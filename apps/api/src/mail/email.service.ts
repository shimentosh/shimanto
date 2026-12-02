import { Inject, Injectable, Logger } from '@nestjs/common';
import { ENV } from '../config/config.module.js';
import type { Env } from '../config/env.js';
import { Prisma } from '../generated/prisma/client.js';
import { JobsService } from '../jobs/jobs.types.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { SettingsService } from '../settings/settings.service.js';
import { EmailConfigService } from './email-config.service.js';
import { type TemplateData, type TemplateKey, renderTemplate } from './transactional.js';

export interface SendOptions<K extends TemplateKey> {
  to: string;
  data: TemplateData<K>;
  /**
   * Stable key for this logical email, e.g. `order:<id>:payment-successful`. A repeated event
   * (webhook retry, double click) with the same key sends nothing.
   */
  idempotencyKey: string;
  customerId?: string | null;
  orderId?: string | null;
  ticketId?: string | null;
}

/**
 * The one way to send transactional email: render the template, record an EmailEvent (QUEUED),
 * enqueue delivery. The unique idempotency key turns duplicates into no-ops.
 */
@Injectable()
export class EmailService {
  private readonly logger = new Logger('Email');

  constructor(
    private readonly prisma: PrismaService,
    private readonly jobs: JobsService,
    private readonly settings: SettingsService,
    private readonly mailConfig: EmailConfigService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  /**
   * Returns false when this email was already sent (or queued) for the same key. One that only
   * went to the `log` provider counts as never sent, and goes out again once a real provider
   * (Resend or SMTP) is set up.
   */
  async send<K extends TemplateKey>(key: K, options: SendOptions<K>): Promise<boolean> {
    const general = await this.settings.general();
    const rendered = renderTemplate(key, options.data, {
      storeName: general.storeName,
      siteUrl: this.env.SITE_URL,
      supportUrl: `${this.env.PORTAL_URL}/support`,
    });

    let eventId: string;
    try {
      const event = await this.prisma.emailEvent.create({
        data: {
          type: key,
          recipient: options.to,
          subject: rendered.subject,
          idempotencyKey: options.idempotencyKey,
          customerId: options.customerId ?? null,
          orderId: options.orderId ?? null,
          ticketId: options.ticketId ?? null,
        },
      });
      eventId = event.id;
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')) {
        throw error;
      }
      // Sent earlier by the `log` provider (email not set up yet), so the customer never got it:
      // now that a real provider is set up, send it for real. Claiming the row atomically keeps
      // two retries from both sending. With `log` still in use, a duplicate stays a no-op.
      const realProvider = (await this.mailConfig.config()).provider !== 'log';
      const claimed = realProvider
        ? await this.prisma.emailEvent.updateMany({
            where: { idempotencyKey: options.idempotencyKey, provider: 'log' },
            data: {
              status: 'QUEUED',
              provider: null,
              providerMessageId: null,
              failureReason: null,
              sentAt: null,
              recipient: options.to,
              subject: rendered.subject,
            },
          })
        : { count: 0 };
      if (!claimed.count) {
        this.logger.debug(`Skipped duplicate ${key} (${options.idempotencyKey})`);
        return false;
      }
      const event = await this.prisma.emailEvent.findUniqueOrThrow({
        where: { idempotencyKey: options.idempotencyKey },
        select: { id: true },
      });
      eventId = event.id;
    }

    await this.jobs.enqueue('mail.send', {
      to: options.to,
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
      replyTo: general.supportEmail ?? undefined,
      eventId,
    });
    return true;
  }
}
