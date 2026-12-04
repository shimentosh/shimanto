import { randomBytes } from 'node:crypto';
import {
  Controller,
  Delete,
  Get,
  HttpCode,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Post,
  Req,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
  API_KEY_PREFIX,
  type ApiKey,
  ApiKeyInputSchema,
  ApiKeySchema,
  type CreatedApiKey,
  CreatedApiKeySchema,
  type CurrentApiKey,
  CurrentApiKeySchema,
} from '@shimanto/types';
import { z } from 'zod';
import { type Actor, AuditService } from '../audit/audit.service.js';
import type { AuthUser, AuthedRequest } from '../auth/auth.types.js';
import { sha256 } from '../auth/crypto.js';
import { AdminAuth, CurrentUser, SessionOnly } from '../auth/guards.js';
import { unprocessable } from '../common/validate.js';
import { ApiZodResponse, ZodBody } from '../common/zod.js';
import type { ApiKey as ApiKeyRow } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

const MAX_ACTIVE_KEYS = 20;

function toApiKey(k: ApiKeyRow): ApiKey {
  return {
    id: k.id,
    name: k.name,
    prefix: k.prefix,
    access: k.access,
    lastUsedAt: k.lastUsedAt?.toISOString() ?? null,
    expiresAt: k.expiresAt?.toISOString() ?? null,
    revokedAt: k.revokedAt?.toISOString() ?? null,
    createdAt: k.createdAt.toISOString(),
  };
}

/** Each admin manages their own keys. A key acts as its admin, with that admin's role. */
@Injectable()
export class ApiKeysService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list(userId: string): Promise<ApiKey[]> {
    const rows = await this.prisma.apiKey.findMany({
      where: { userId },
      orderBy: [{ revokedAt: { sort: 'desc', nulls: 'first' } }, { createdAt: 'desc' }],
    });
    return rows.map(toApiKey);
  }

  async create(
    userId: string,
    input: z.output<typeof ApiKeyInputSchema>,
    actor: Actor,
  ): Promise<CreatedApiKey> {
    const active = await this.prisma.apiKey.count({ where: { userId, revokedAt: null } });
    if (active >= MAX_ACTIVE_KEYS) {
      unprocessable(`You already have ${MAX_ACTIVE_KEYS} keys. Revoke one first.`, 'name');
    }
    // 32 random bytes, base64url: 43 characters of entropy after the prefix.
    const key = `${API_KEY_PREFIX}${randomBytes(32).toString('base64url')}`;
    const row = await this.prisma.apiKey.create({
      data: {
        name: input.name,
        prefix: key.slice(0, API_KEY_PREFIX.length + 8),
        hash: sha256(key),
        access: input.access,
        userId,
        expiresAt: input.expiresInDays
          ? new Date(Date.now() + input.expiresInDays * 86_400_000)
          : null,
      },
    });
    await this.audit.record(actor, 'api-key.create', 'ApiKey', row.id, {
      name: row.name,
      access: row.access,
    });
    return { ...toApiKey(row), key };
  }

  async current(id: string | undefined): Promise<CurrentApiKey> {
    const row = id ? await this.prisma.apiKey.findUnique({ where: { id } }) : null;
    if (!row) throw new NotFoundException('This request was not signed with an API key');
    return { id: row.id, name: row.name, access: row.access };
  }

  async revoke(userId: string, id: string, actor: Actor): Promise<void> {
    const { count } = await this.prisma.apiKey.updateMany({
      where: { id, userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    if (!count) throw new NotFoundException('Key not found or already revoked');
    await this.audit.record(actor, 'api-key.revoke', 'ApiKey', id);
  }
}

const actor = (user: AuthUser): Actor => ({ type: 'user', id: user.id });

@ApiTags('admin · api keys')
@AdminAuth()
@SessionOnly()
@Controller('admin/api-keys')
export class AdminApiKeysController {
  constructor(private readonly keys: ApiKeysService) {}

  @Get()
  @ApiZodResponse(z.array(ApiKeySchema))
  list(@CurrentUser() user: AuthUser) {
    return this.keys.list(user.id);
  }

  @Post()
  @ApiZodResponse(CreatedApiKeySchema, 201)
  create(
    @ZodBody(ApiKeyInputSchema) body: z.output<typeof ApiKeyInputSchema>,
    @CurrentUser() user: AuthUser,
  ) {
    return this.keys.create(user.id, body, actor(user));
  }

  @Delete(':id')
  @HttpCode(204)
  async revoke(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    await this.keys.revoke(user.id, id, actor(user));
  }
}

/** The key that signed this request: the MCP server asks, to offer only the tools it allows. */
@ApiTags('admin · api keys')
@AdminAuth()
@Controller('admin/api-key')
export class CurrentApiKeyController {
  constructor(private readonly keys: ApiKeysService) {}

  @Get()
  @ApiZodResponse(CurrentApiKeySchema)
  current(@Req() req: AuthedRequest) {
    return this.keys.current(req.apiKeyId);
  }
}

@Module({
  controllers: [AdminApiKeysController, CurrentApiKeyController],
  providers: [ApiKeysService],
})
export class ApiKeysModule {}
