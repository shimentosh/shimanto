import {
  Controller,
  HttpCode,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { type Actor, AuditService } from '../audit/audit.service.js';
import type { AuthUser } from '../auth/auth.types.js';
import { AdminAuth, CurrentUser } from '../auth/guards.js';
import { ApiZodResponse, ZodBody } from '../common/zod.js';
import { ENV } from '../config/config.module.js';
import type { Env } from '../config/env.js';
import { EmailService } from '../mail/email.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ENTITLED_ORDER } from './status.js';

const line = z.string().trim().min(1);

export const ProductUpdateAnnouncementSchema = z.object({
  /** One update, e.g. a commit sha or a release id: each buyer gets one email per key. */
  key: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[\w.:-]+$/),
  lang: z.enum(['en', 'bn']).default('en'),
  subject: line.max(150),
  heading: line.max(120),
  intro: line.max(600),
  highlights: z.array(line.max(240)).max(12).default([]),
  version: z.string().trim().max(60).optional(),
  video: z
    .object({
      url: z.url({ protocol: /^https$/ }),
      imageUrl: z.url({ protocol: /^https$/ }),
      caption: z.string().trim().max(160).optional(),
    })
    .optional(),
  guideUrl: z.url({ protocol: /^https$/ }).optional(),
  /** Send only this one address (it need not be a buyer), to preview the email. */
  testTo: z.email().optional(),
});

export const ProductUpdateAnnouncementResultSchema = z.object({
  /** Buyers the update is for. */
  recipients: z.number().int(),
  /** Emails queued now. */
  sent: z.number().int(),
  /** Buyers who already had this update's email. */
  skipped: z.number().int(),
});

type Announcement = z.output<typeof ProductUpdateAnnouncementSchema>;
type Result = z.output<typeof ProductUpdateAnnouncementResultSchema>;

/**
 * Tells everyone who bought a product that a new version is out: one email per buyer per update
 * key, so the publisher can call this on every release without anyone getting it twice.
 */
@Injectable()
export class ProductUpdatesService {
  private readonly logger = new Logger('ProductUpdates');

  constructor(
    private readonly prisma: PrismaService,
    private readonly email: EmailService,
    private readonly audit: AuditService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  async announce(productId: string, input: Announcement, actor: Actor): Promise<Result> {
    const product = await this.prisma.product.findFirst({
      where: { OR: [{ id: productId }, { slug: productId }] },
      select: { id: true, name: true, slug: true },
    });
    if (!product) throw new NotFoundException('Product not found');

    const data = (name: string | null) => ({
      name: name?.split(' ')[0] ?? null,
      productName: product.name,
      lang: input.lang,
      version: input.version,
      subject: input.subject,
      heading: input.heading,
      intro: input.intro,
      highlights: input.highlights,
      video: input.video,
      url: `${this.env.PORTAL_URL}/downloads`,
      guideUrl: input.guideUrl,
    });

    if (input.testTo) {
      const sent = await this.email.send('productUpdated', {
        to: input.testTo,
        data: data(null),
        idempotencyKey: `update-test:${product.id}:${input.key}:${Date.now()}`,
      });
      return { recipients: 1, sent: sent ? 1 : 0, skipped: sent ? 0 : 1 };
    }

    const buyers = await this.prisma.customer.findMany({
      where: {
        status: 'ACTIVE',
        orders: {
          some: { status: { in: ENTITLED_ORDER }, items: { some: { productId: product.id } } },
        },
      },
      select: { id: true, email: true, name: true },
      orderBy: { createdAt: 'asc' },
    });

    let sent = 0;
    for (const buyer of buyers) {
      const queued = await this.email.send('productUpdated', {
        to: buyer.email,
        data: data(buyer.name),
        idempotencyKey: `update:${product.id}:${input.key}:${buyer.id}`,
        customerId: buyer.id,
      });
      if (queued) sent += 1;
    }

    const result = { recipients: buyers.length, sent, skipped: buyers.length - sent };
    this.logger.log(`${product.slug} update ${input.key}: ${sent} of ${buyers.length} emailed`);
    await this.audit.record(actor, 'product.update-announced', 'Product', product.id, {
      key: input.key,
      subject: input.subject,
      ...result,
    });
    return result;
  }
}

const actor = (user: AuthUser) => ({ type: 'user' as const, id: user.id });

@ApiTags('admin · products')
@AdminAuth()
@Controller('admin/products')
export class AdminProductUpdatesController {
  constructor(private readonly updates: ProductUpdatesService) {}

  /** Email every buyer of the product about a new version (once per buyer per key). */
  @Post(':id/announce-update')
  @HttpCode(200)
  @ApiZodResponse(ProductUpdateAnnouncementResultSchema)
  announce(
    @Param('id') id: string,
    @ZodBody(ProductUpdateAnnouncementSchema) body: Announcement,
    @CurrentUser() user: AuthUser,
  ) {
    return this.updates.announce(id, body, actor(user));
  }
}
