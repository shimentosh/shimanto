import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException,
  UseGuards,
  applyDecorators,
  createParamDecorator,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  ApiBearerAuth,
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { API_KEY_PREFIX, type Role } from '@shimanto/types';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService, toAuthUser } from './auth.service.js';
import { ACCESS_COOKIE, type AuthUser, type AuthedRequest, CUSTOMER_COOKIE } from './auth.types.js';
import { CustomerSessionService } from './customer-session.service.js';
import { sha256 } from './crypto.js';

const ROLES_KEY = 'roles';
const SESSION_ONLY_KEY = 'sessionOnly';
const SUPPORT_KEYS_KEY = 'supportKeys';
const ANY_KEY_ACCESS_KEY = 'anyKeyAccess';

/**
 * Marks endpoints an admin API key may not call, only a signed-in admin: making keys, managing
 * users, and settings (payment, storage and email credentials). A leaked key can then neither
 * keep itself alive nor redirect money or mail.
 */
export const SessionOnly = () => SetMetadata(SESSION_ONLY_KEY, true);

/**
 * Marks a change a "Sales & support" key may make: replying to tickets, resending receipts,
 * retrying deliveries, password resets, lead notes. Everything else that changes the store needs
 * a full-access key. Read-only keys may only read (GET).
 */
export const SupportKeys = () => SetMetadata(SUPPORT_KEYS_KEY, true);

/**
 * Lets a key of any access level POST here. Only for the MCP endpoint: every MCP message is a
 * POST, even a read, and the MCP server limits the tools to the key's level and calls the API back
 * with the same key, so each change still meets this guard.
 */
export const AnyKeyAccess = () => SetMetadata(ANY_KEY_ACCESS_KEY, true);

function bearer(req: AuthedRequest): string | undefined {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7);
  return (req.cookies as Record<string, string> | undefined)?.[ACCESS_COOKIE];
}

/** Admin auth: verifies the access token (cookie or Bearer), then checks @Roles. Disabled users are rejected. */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly auth: AuthService,
    private readonly prisma: PrismaService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthedRequest>();
    const token = bearer(req);
    if (!token) throw new UnauthorizedException('Not signed in');

    const user = token.startsWith(API_KEY_PREFIX)
      ? await this.userForApiKey(token, req, context)
      : await this.userForSession(token);
    // Disabling the admin also stops their API keys, at once.
    if (!user || user.disabledAt) throw new UnauthorizedException('Not signed in');
    req.user = toAuthUser(user);

    const roles = this.reflector.getAllAndOverride<Role[] | undefined>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (roles?.length && !roles.includes(user.role))
      throw new ForbiddenException('Insufficient role');
    return true;
  }

  private async userForSession(token: string) {
    let sub: string;
    try {
      ({ sub } = await this.auth.verifyAccessToken(token));
    } catch {
      throw new UnauthorizedException('Session expired');
    }
    // Look the user up so role changes and disabling take effect immediately, not at token expiry.
    return this.prisma.user.findUnique({ where: { id: sub } });
  }

  private async userForApiKey(token: string, req: AuthedRequest, context: ExecutionContext) {
    const key = await this.prisma.apiKey.findUnique({
      where: { hash: sha256(token) },
      include: { user: true },
    });
    if (!key || key.revokedAt || (key.expiresAt && key.expiresAt <= new Date())) {
      throw new UnauthorizedException('Invalid or revoked API key');
    }
    const sessionOnly = this.reflector.getAllAndOverride<boolean | undefined>(SESSION_ONLY_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (sessionOnly) {
      throw new ForbiddenException('API keys can’t do this. Sign in to the admin instead.');
    }
    const anyAccess = this.reflector.getAllAndOverride<boolean | undefined>(ANY_KEY_ACCESS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (key.access !== 'FULL' && !anyAccess && !['GET', 'HEAD'].includes(req.method)) {
      const support = this.reflector.getAllAndOverride<boolean | undefined>(SUPPORT_KEYS_KEY, [
        context.getHandler(),
        context.getClass(),
      ]);
      if (key.access === 'READ' || !support) {
        throw new ForbiddenException(
          key.access === 'READ'
            ? 'This API key is read-only.'
            : 'This API key is for sales and support. Use a full-access key for this.',
        );
      }
    }
    req.apiKeyId = key.id;
    req.apiKeyAccess = key.access;
    // Record use at most once a minute; never hold the request up for it.
    if (!key.lastUsedAt || Date.now() - key.lastUsedAt.getTime() > 60_000) {
      void this.prisma.apiKey
        .update({ where: { id: key.id }, data: { lastUsedAt: new Date() } })
        .catch(() => undefined);
    }
    return key.user;
  }
}

/** `@Auth()` = any admin user; `@Auth('SUPER_ADMIN')` = only those roles. Also documents it. */
export function Auth(...roles: Role[]) {
  return applyDecorators(
    SetMetadata(ROLES_KEY, roles),
    UseGuards(AuthGuard),
    ApiCookieAuth(ACCESS_COOKIE),
    ApiBearerAuth(),
    ApiUnauthorizedResponse({ description: 'Not signed in' }),
    ...(roles.length ? [ApiForbiddenResponse({ description: 'Insufficient role' })] : []),
  );
}

/** Editors and super admins: everyone who works in the admin panel. */
export const AdminAuth = () => Auth('SUPER_ADMIN', 'EDITOR');

export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): AuthUser =>
    ctx.switchToHttp().getRequest<AuthedRequest>().user!,
);

/**
 * Customer auth: the `sx_cs` session cookie of the customer portal. It grants access to that
 * customer's own orders, downloads and tickets only. Admin tokens are rejected here, and customer
 * tokens by AuthGuard.
 */
@Injectable()
export class CustomerGuard implements CanActivate {
  constructor(private readonly sessions: CustomerSessionService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthedRequest>();
    req.customerId = await this.sessions.verify(req);
    return true;
  }
}

export function CustomerAuth() {
  return applyDecorators(
    UseGuards(CustomerGuard),
    ApiCookieAuth(CUSTOMER_COOKIE),
    ApiUnauthorizedResponse({ description: 'Not signed in as a customer' }),
  );
}

export const CurrentCustomerId = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): string =>
    ctx.switchToHttp().getRequest<AuthedRequest>().customerId!,
);
