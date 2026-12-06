import { createHmac, timingSafeEqual } from 'node:crypto';
import {
  Controller,
  Get,
  Headers,
  HttpCode,
  Inject,
  Injectable,
  NotFoundException,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { z } from 'zod';
import { CurrentCustomerId, CustomerAuth } from '../auth/guards.js';
import { ENTITLED_ORDER } from '../commerce/status.js';
import { ApiZodResponse, ZodQuery } from '../common/zod.js';
import { ENV } from '../config/config.module.js';
import type { Env } from '../config/env.js';
import { StorageService } from '../media/storage.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

export const UpdateKeySchema = z.object({ key: z.string() });

export const LatestUpdateSchema = z.object({
  label: z.string(),
  /** As published, e.g. "2026-12-07 · 5241a37". */
  version: z.string().nullable(),
  /** The commit, when the version carries one. */
  sha: z.string().nullable(),
  filename: z.string(),
  size: z.number().int(),
  /** A private link to the zip, valid for 10 minutes. */
  url: z.string(),
});

const PREFIX = 'cosu_';

/**
 * Update keys let an app a buyer runs on their own computer (Content OS) fetch its newest version
 * without a browser session. A key is the customer id signed with the server secret, so nothing is
 * stored, and every use checks the purchase again: a refund or a disabled account stops updates.
 */
@Injectable()
export class UpdatesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  private sign(customerId: string): string {
    return createHmac('sha256', this.env.JWT_ACCESS_SECRET)
      .update(`update-key:v1:${customerId}`)
      .digest('base64url')
      .slice(0, 32);
  }

  keyFor(customerId: string): { key: string } {
    return { key: `${PREFIX}${customerId}_${this.sign(customerId)}` };
  }

  private customerFor(authorization: string | undefined): string {
    const key = authorization?.replace(/^Bearer\s+/i, '').trim() ?? '';
    // the customer id (a cuid) never holds "_"; the signature (base64url) can
    const body = key.startsWith(PREFIX) ? key.slice(PREFIX.length) : '';
    const cut = body.indexOf('_');
    const [customerId, mac] = cut > 0 ? [body.slice(0, cut), body.slice(cut + 1)] : [];
    if (customerId && mac) {
      const want = Buffer.from(this.sign(customerId));
      const got = Buffer.from(mac);
      if (want.length === got.length && timingSafeEqual(want, got)) return customerId;
    }
    throw new UnauthorizedException('This update key is not valid. Connect again from Studio.');
  }

  /** The newest file with this label among the products the key's owner is entitled to. */
  async latest(authorization: string | undefined, label: string) {
    const customerId = this.customerFor(authorization);
    const file = await this.prisma.productFile.findFirst({
      where: {
        label,
        product: {
          orderItems: {
            some: {
              order: {
                customerId,
                status: { in: ENTITLED_ORDER },
                customer: { status: 'ACTIVE' },
              },
            },
          },
        },
      },
      orderBy: { media: { createdAt: 'desc' } },
      include: { media: true },
    });
    if (!file) throw new NotFoundException('No purchase with this file was found for this key.');
    return {
      label: file.label,
      version: file.version,
      sha: file.version?.split('·')[1]?.trim() || null,
      filename: file.media.filename,
      size: file.media.size,
      url: await this.storage.signedDownloadUrl(file.media.key, file.media.filename, 600),
    };
  }
}

/** The signed-in buyer's update key, for connecting an app on their computer. */
@ApiTags('customer · portal')
@CustomerAuth()
@Controller('account')
export class AccountUpdateKeyController {
  constructor(private readonly updates: UpdatesService) {}

  @Post('update-key')
  @HttpCode(200)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiZodResponse(UpdateKeySchema)
  key(@CurrentCustomerId() customerId: string) {
    return this.updates.keyFor(customerId);
  }
}

/** For apps on the buyer's computer: the newest version they own, by update key. */
@ApiTags('updates')
@Controller('updates')
export class UpdatesController {
  constructor(private readonly updates: UpdatesService) {}

  @Get('latest')
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @ApiZodResponse(LatestUpdateSchema)
  latest(
    @Headers('authorization') authorization: string | undefined,
    @ZodQuery(z.object({ file: z.string().trim().min(1).max(120) })) q: { file: string },
  ) {
    return this.updates.latest(authorization, q.file);
  }
}
