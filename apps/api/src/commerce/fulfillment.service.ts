import type { LicenseInstaller, LicenseView } from '@shimanto/types';
import {
  Inject,
  Injectable,
  Logger,
  type OnModuleInit,
  UnprocessableEntityException,
} from '@nestjs/common';
import { AnalyticsService } from '../analytics/analytics.service.js';
import { type Actor, AuditService } from '../audit/audit.service.js';
import { unprocessable } from '../common/validate.js';
import { ENV } from '../config/config.module.js';
import type { Env } from '../config/env.js';
import type {
  Customer,
  Delivery,
  DeliveryStatus,
  DeliveryType,
  Order,
} from '../generated/prisma/client.js';
import { GitHubClient } from '../github/github.client.js';
import { type SecretBox, settingsBox } from '../common/secret-box.js';
import {
  LicenseServer,
  LicenseServerError,
  type PartnerLicense,
} from '../licenses/license-server.js';
import { JobsService } from '../jobs/jobs.types.js';
import { EmailService } from '../mail/email.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { mergeCommunityLinks, setupGuidesOf } from './community.js';
import {
  ENTITLED_ORDER,
  RETRYABLE,
  fulfillmentFor,
  orderStatusFor,
  staleDeliveries,
} from './status.js';
import { UnpaidLeadsService } from './unpaid-leads.service.js';

const SYSTEM: Actor = { type: 'system' };
/** Portal views re-check pending GitHub invitations at most this often. */
const SYNC_INTERVAL_MS = 2 * 60_000;

type DeliveryWithContext = Delivery & {
  order: Order;
  customer: Customer;
  product: {
    name: string;
    githubOwner: string | null;
    githubRepo: string | null;
    licenseProduct: string | null;
    licenseUpdateMonths: number | null;
    setupGuideUrl: string | null;
  };
};

const withContext = {
  order: true,
  customer: true,
  product: {
    select: {
      name: true,
      githubOwner: true,
      githubRepo: true,
      licenseProduct: true,
      licenseUpdateMonths: true,
      setupGuideUrl: true,
    },
  },
} as const;

/**
 * Where an order item's key is filed at the license server: the store, the order number and the
 * item's place in the order, e.g. "shimanto-1042-1". Readable in Vibemonk's Partner sales, and
 * fixed once the order exists, so issuing again answers the same key.
 */
/** A key as its buyer sees it: the key always; where it runs only from a live answer. */
export function licenseViewOf(key: string, live: PartnerLicense | null): LicenseView {
  return {
    key,
    status: live?.status ?? 'active',
    updatesUntil: live ? live.updatesUntil : null,
    activation: live?.activation ?? null,
    domainChanges: live?.domainChanges ?? null,
    productSlug: live?.product.slug ?? null,
    installCommand: live?.install?.command ?? null,
    // The kit downloads wherever the one-line install does: the product has an installer.
    installer: Boolean(live?.install && live.status === 'active'),
    live: Boolean(live),
  };
}

export function licenseRefFor(orderNumber: number, position: number): string {
  return `shimanto-${orderNumber}-${position}`;
}

/**
 * Turns an entitled order into deliveries, one per order item and delivery method:
 * private R2 files (READY at once), GitHub repository access (invitation via the App), license
 * keys from the license server (READY once issued) and manual deliveries (PENDING until an admin
 * sends it by hand and marks it delivered).
 * Every step is idempotent: deliveries are unique per item + type, work on a delivery is claimed
 * with an optimistic lock, and emails carry idempotency keys, so retries never duplicate.
 */
@Injectable()
export class FulfillmentService implements OnModuleInit {
  private readonly logger = new Logger('Fulfillment');
  private readonly box: SecretBox;

  constructor(
    private readonly prisma: PrismaService,
    private readonly github: GitHubClient,
    private readonly email: EmailService,
    private readonly jobs: JobsService,
    private readonly audit: AuditService,
    private readonly analytics: AnalyticsService,
    private readonly unpaidLeads: UnpaidLeadsService,
    private readonly licenses: LicenseServer,
    @Inject(ENV) private readonly env: Env,
  ) {
    this.box = settingsBox(env);
  }

  onModuleInit() {
    this.jobs.register('fulfillment.run', ({ orderId }) => this.run(orderId));
  }

  private portal(path: string) {
    return `${this.env.PORTAL_URL}${path}`;
  }

  /** Creates missing deliveries and processes every pending one. Safe to run any number of times. */
  async run(orderId: string): Promise<void> {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: { include: { product: true }, orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] },
      },
    });
    if (!order || !ENTITLED_ORDER.includes(order.status)) return;
    // They paid: a follow-up lead from an earlier unpaid order is won, never in the way.
    await this.unpaidLeads
      .markWon(orderId)
      .catch((error: Error) => this.logger.warn(`Lead not marked won: ${error.message}`));

    for (const [index, item] of order.items.entries()) {
      const types: DeliveryType[] = [
        ...(item.product.deliverFiles ? (['R2'] as const) : []),
        ...(item.product.deliverGithub ? (['GITHUB'] as const) : []),
        ...(item.product.deliverManual ? (['MANUAL'] as const) : []),
        ...(item.product.deliverLicense ? (['LICENSE'] as const) : []),
      ];
      for (const type of types) {
        await this.prisma.delivery.upsert({
          where: { orderItemId_type: { orderItemId: item.id, type } },
          create: {
            orderId,
            orderItemId: item.id,
            customerId: order.customerId,
            productId: item.productId,
            type,
            // Repository snapshot, from the product (admin-set). Never from customer input.
            ...(type === 'GITHUB'
              ? { githubOwner: item.product.githubOwner, githubRepo: item.product.githubRepo }
              : {}),
            ...(type === 'LICENSE' ? { licenseRef: licenseRefFor(order.number, index + 1) } : {}),
          },
          update: {},
        });
      }
      // The product changed how it delivers: what never reached the buyer the old way is retired.
      const existing = await this.prisma.delivery.findMany({
        where: { orderItemId: item.id },
        select: { id: true, type: true, status: true },
      });
      for (const stale of staleDeliveries(types, existing)) {
        await this.prisma.delivery.update({
          where: { id: stale.id },
          data: {
            status: 'REVOKED',
            revokedAt: new Date(),
            lastError: 'Retired: the product no longer delivers this way',
          },
        });
        await this.audit.record(SYSTEM, 'delivery.retire', 'Delivery', stale.id, {
          orderId,
          type: stale.type,
          from: stale.status,
        });
      }
    }

    const pending = await this.prisma.delivery.findMany({
      where: { orderId, status: { in: ['PENDING', 'ACTION_REQUIRED'] } },
      include: withContext,
      orderBy: { createdAt: 'asc' },
    });
    const readyFiles: string[] = [];
    const readyProductIds = new Set<string>();
    let fileCount = 0;
    for (const delivery of pending) {
      // Sent by hand: it waits, PENDING, until an admin marks it delivered.
      if (delivery.type === 'MANUAL') continue;
      if (delivery.type === 'LICENSE') {
        await this.deliverLicense(delivery);
      } else if (delivery.type === 'R2') {
        const count = await this.deliverFiles(delivery);
        if (count > 0) {
          readyFiles.push(delivery.product.name);
          readyProductIds.add(delivery.productId);
          fileCount += count;
        }
      } else {
        await this.deliverGithub(delivery);
      }
    }

    if (readyFiles.length) {
      const customer = pending[0]!.customer;
      await this.email.send('downloadAvailable', {
        to: customer.email,
        customerId: order.customerId,
        orderId,
        idempotencyKey: `order:${orderId}:downloads`,
        data: {
          name: customer.name,
          productName: readyFiles.join(', '),
          orderNumber: order.number,
          fileCount,
          url: this.portal('/downloads'),
          // The order is entitled (checked above), so its buyer gets the community invites.
          community: mergeCommunityLinks(
            order.items
              .filter((i) => readyProductIds.has(i.productId))
              .map((i) => i.product.communityLinks),
          ),
          guides: setupGuidesOf(
            order.items.filter((i) => readyProductIds.has(i.productId)).map((i) => i.product),
          ),
        },
      });
    }
    await this.recompute(orderId);
  }

  /** Claims a delivery for processing. False when someone else changed it first. */
  private async claim(delivery: Delivery): Promise<boolean> {
    const { count } = await this.prisma.delivery.updateMany({
      where: { id: delivery.id, attempts: delivery.attempts },
      data: { attempts: { increment: 1 } },
    });
    return count === 1;
  }

  // ───────────── R2 files ─────────────

  private async deliverFiles(delivery: DeliveryWithContext): Promise<number> {
    if (!(await this.claim(delivery))) return 0;
    const files = await this.prisma.productFile.count({ where: { productId: delivery.productId } });
    if (files === 0) {
      await this.prisma.delivery.update({
        where: { id: delivery.id },
        data: { status: 'FAILED', lastError: 'No files are attached to this product' },
      });
      return 0;
    }
    await this.prisma.delivery.update({
      where: { id: delivery.id },
      data: { status: 'READY', lastError: null, deliveredAt: new Date(), revokedAt: null },
    });
    return files;
  }

  // ───────────── License keys ─────────────

  /**
   * The license keys behind these deliveries, as their buyer sees them: only issued keys (READY)
   * of entitled orders, each opened from its seal. With `live`, the license server is asked where
   * each key runs; when it can't be reached the key still shows, with `live: false`.
   */
  async licenseViews(
    deliveryIds: string[],
    opts: { live: boolean },
  ): Promise<Map<string, LicenseView>> {
    const views = new Map<string, LicenseView>();
    if (!deliveryIds.length) return views;
    const rows = await this.prisma.delivery.findMany({
      where: {
        id: { in: deliveryIds },
        type: 'LICENSE',
        status: 'READY',
        licenseKeySealed: { not: null },
        order: { status: { in: ENTITLED_ORDER } },
      },
      select: { id: true, licenseRef: true, licenseKeySealed: true },
    });
    await Promise.all(
      rows.map(async (row) => {
        const key = row.licenseKeySealed ? this.box.open(row.licenseKeySealed) : null;
        if (!key) return;
        const live =
          opts.live && row.licenseRef && this.licenses.configured
            ? await this.licenses.get(row.licenseRef).catch((error: Error) => {
                this.logger.warn(`License ${row.licenseRef} not read: ${error.message}`);
                return null;
              })
            : null;
        views.set(row.id, licenseViewOf(key, live));
      }),
    );
    return views;
  }

  /**
   * The buyer frees their key from the domain it runs on, to move it to another server. Only an
   * issued key of an entitled order of theirs; the license server's refusal is passed on.
   */
  async releaseLicense(customerId: string, deliveryId: string): Promise<void> {
    const delivery = await this.buyersLicense(customerId, deliveryId);
    try {
      await this.licenses.release(delivery.licenseRef);
    } catch (error) {
      this.refusedForBuyer(error);
    }
    await this.audit.record(SYSTEM, 'delivery.license.release', 'Delivery', delivery.id, {
      orderId: delivery.orderId,
      by: 'customer',
      customerId,
    });
  }

  /**
   * The installer kit for the buyer's key, as a link that lives 30 minutes: the newest release
   * its updates include. Asked fresh every time, so a revoked key or an ended order gets nothing.
   */
  async licenseInstaller(customerId: string, deliveryId: string): Promise<LicenseInstaller> {
    const delivery = await this.buyersLicense(customerId, deliveryId);
    try {
      const kit = await this.licenses.installer(delivery.licenseRef);
      return {
        url: kit.url,
        filename: kit.filename,
        version: kit.version,
        size: kit.size,
        sha256: kit.sha256,
      };
    } catch (error) {
      this.refusedForBuyer(error);
    }
  }

  /** An issued key of an entitled order of the buyer's, or a 422. */
  private async buyersLicense(customerId: string, deliveryId: string) {
    const delivery = await this.prisma.delivery.findFirst({
      where: {
        id: deliveryId,
        customerId,
        type: 'LICENSE',
        status: 'READY',
        order: { status: { in: ENTITLED_ORDER } },
      },
      select: { id: true, orderId: true, licenseRef: true },
    });
    if (!delivery?.licenseRef) unprocessable('This license isn’t available');
    return { ...delivery, licenseRef: delivery.licenseRef };
  }

  /**
   * A license server failure as its buyer reads it: the server's own sentence when it refused
   * (e.g. "This key is not active anywhere."), else that it couldn't be reached.
   */
  private refusedForBuyer(error: unknown): never {
    const status = error instanceof LicenseServerError ? error.status : undefined;
    unprocessable(
      status && status >= 400 && status < 500 && status !== 404
        ? (error as Error).message.replace(/^The license server answered \d+: /, '')
        : 'The license server couldn’t be reached. Try again in a minute.',
    );
  }

  /**
   * Asks the license server for the item's key (idempotent by its ref, so a retry gets the same
   * key), keeps it sealed, and emails the buyer that it is ready. A failure is FAILED with the
   * reason, for an admin or the buyer to retry.
   */
  private async deliverLicense(delivery: DeliveryWithContext): Promise<void> {
    if (!(await this.claim(delivery))) return;
    const { customer, product } = delivery;
    const ref = delivery.licenseRef;
    const fail = (lastError: string) =>
      this.prisma.delivery.update({
        where: { id: delivery.id },
        data: { status: 'FAILED', lastError: lastError.slice(0, 500), lastSyncedAt: new Date() },
      });
    if (!ref) return void (await fail('The delivery has no license reference'));
    if (!product.licenseProduct) {
      return void (await fail('The product names no license product (e.g. clientos)'));
    }
    try {
      let license = await this.licenses.issue(ref, {
        product: product.licenseProduct,
        buyer: { email: customer.email, name: customer.name },
        updateMonths: product.licenseUpdateMonths,
        note: `${product.name}, order #${delivery.order.number}`,
      });
      // Issued before, then revoked (an order that was cancelled and is paid again): back on.
      if (license.status === 'revoked') license = await this.licenses.reinstate(ref);
      await this.prisma.delivery.update({
        where: { id: delivery.id },
        data: {
          status: 'READY',
          licenseKeySealed: this.box.seal(license.key),
          licenseLast4: license.keyLast4,
          lastError: null,
          lastSyncedAt: new Date(),
          deliveredAt: new Date(),
          revokedAt: null,
        },
      });
      await this.email.send('licenseReady', {
        to: customer.email,
        customerId: customer.id,
        orderId: delivery.orderId,
        idempotencyKey: `delivery:${delivery.id}:license`,
        data: {
          name: customer.name,
          productName: product.name,
          orderNumber: delivery.order.number,
          licenseKey: license.key,
          installCommand: license.install?.command ?? null,
          updatesUntil: license.updatesUntil,
          url: this.portal(`/orders/${delivery.order.number}`),
          guideUrl: product.setupGuideUrl,
        },
      });
    } catch (error) {
      const message = (error as Error).message;
      this.logger.warn(`License delivery ${delivery.id} failed: ${message}`);
      await fail(message);
    }
  }

  // ───────────── GitHub repository access ─────────────

  private async setGithub(id: string, status: DeliveryStatus, data: Partial<Delivery> = {}) {
    return this.prisma.delivery.update({
      where: { id },
      data: { status, lastSyncedAt: new Date(), ...data },
    });
  }

  private async deliverGithub(delivery: DeliveryWithContext): Promise<void> {
    if (!(await this.claim(delivery))) return;
    const { customer } = delivery;
    const owner = delivery.githubOwner ?? delivery.product.githubOwner;
    const repo = delivery.githubRepo ?? delivery.product.githubRepo;

    if (!owner || !repo) {
      await this.setGithub(delivery.id, 'FAILED', {
        lastError: 'The product has no GitHub repository configured',
      });
      return;
    }
    if (!this.github.mode) {
      await this.setGithub(delivery.id, 'FAILED', {
        githubOwner: owner,
        githubRepo: repo,
        lastError: 'GitHub delivery is not configured on the server (no App or token)',
      });
      return;
    }
    if (!customer.githubId || !customer.githubLogin) {
      await this.setGithub(delivery.id, 'ACTION_REQUIRED', {
        githubOwner: owner,
        githubRepo: repo,
        lastError: null,
      });
      await this.email.send('githubAccessRequired', {
        to: customer.email,
        customerId: customer.id,
        orderId: delivery.orderId,
        idempotencyKey: `order:${delivery.orderId}:github-required`,
        data: {
          name: customer.name,
          productName: delivery.product.name,
          connectUrl: this.portal('/account/github'),
        },
      });
      return;
    }

    // Already invited / granted for the same repository through another order: reuse it.
    const existing = await this.prisma.delivery.findFirst({
      where: {
        id: { not: delivery.id },
        customerId: customer.id,
        type: 'GITHUB',
        githubOwner: { equals: owner, mode: 'insensitive' },
        githubRepo: { equals: repo, mode: 'insensitive' },
        githubUserId: customer.githubId,
        status: { in: ['INVITATION_SENT', 'ACCEPTED'] },
      },
      orderBy: { updatedAt: 'desc' },
    });
    const identity = {
      githubOwner: owner,
      githubRepo: repo,
      githubUserId: customer.githubId,
      githubLogin: customer.githubLogin,
    };
    if (existing) {
      await this.setGithub(delivery.id, existing.status, {
        ...identity,
        githubInvitationId: existing.githubInvitationId,
        lastError: null,
        deliveredAt: new Date(),
        revokedAt: null,
      });
      if (existing.status === 'ACCEPTED') await this.accessReadyEmail(delivery, owner, repo);
      return;
    }

    try {
      const result = await this.github.invite(owner, repo, customer.githubLogin);
      if (result.kind === 'collaborator') {
        await this.setGithub(delivery.id, 'ACCEPTED', {
          ...identity,
          lastError: null,
          deliveredAt: new Date(),
          revokedAt: null,
        });
        await this.accessReadyEmail(delivery, owner, repo);
      } else {
        await this.setGithub(delivery.id, 'INVITATION_SENT', {
          ...identity,
          githubInvitationId: result.invitationId,
          lastError: null,
          deliveredAt: new Date(),
          revokedAt: null,
        });
        await this.email.send('githubInvitationSent', {
          to: customer.email,
          customerId: customer.id,
          orderId: delivery.orderId,
          idempotencyKey: `delivery:${delivery.id}:invited:${result.invitationId}`,
          data: {
            name: customer.name,
            productName: delivery.product.name,
            login: customer.githubLogin,
            invitationUrl: `https://github.com/${owner}/${repo}/invitations`,
          },
        });
      }
    } catch (error) {
      const message = (error as Error).message.slice(0, 500);
      this.logger.warn(`GitHub delivery ${delivery.id} failed: ${message}`);
      await this.setGithub(delivery.id, 'FAILED', { ...identity, lastError: message });
      await this.email.send('githubInvitationFailed', {
        to: customer.email,
        customerId: customer.id,
        orderId: delivery.orderId,
        idempotencyKey: `delivery:${delivery.id}:failed`,
        data: {
          name: customer.name,
          productName: delivery.product.name,
          portalUrl: this.portal(`/orders/${delivery.order.number}`),
        },
      });
    }
  }

  private async accessReadyEmail(delivery: DeliveryWithContext, owner: string, repo: string) {
    await this.analytics.trackGithubAccess({
      deliveryId: delivery.id,
      customerId: delivery.customerId,
      orderId: delivery.orderId,
      productId: delivery.productId,
    });
    return this.email.send('githubAccessReady', {
      to: delivery.customer.email,
      customerId: delivery.customerId,
      orderId: delivery.orderId,
      idempotencyKey: `delivery:${delivery.id}:ready`,
      data: {
        name: delivery.customer.name,
        productName: delivery.product.name,
        repoUrl: `https://github.com/${owner}/${repo}`,
      },
    });
  }

  // ───────────── Status sync, retry, revoke ─────────────

  private async load(deliveryId: string): Promise<DeliveryWithContext> {
    const delivery = await this.prisma.delivery.findUnique({
      where: { id: deliveryId },
      include: withContext,
    });
    if (!delivery) unprocessable('Delivery not found');
    return delivery;
  }

  /** Re-attempts a delivery (FAILED, EXPIRED, waiting for GitHub, or revoked by an admin). */
  async retry(deliveryId: string, actor: Actor, opts: { allowRevoked?: boolean } = {}) {
    const delivery = await this.load(deliveryId);
    if (!ENTITLED_ORDER.includes(delivery.order.status)) {
      unprocessable('This order is not active, so it can’t be delivered');
    }
    if (delivery.type === 'MANUAL') {
      unprocessable('This one is sent by hand: send it, then mark it delivered');
    }
    const allowed: DeliveryStatus[] = opts.allowRevoked ? [...RETRYABLE, 'REVOKED'] : RETRYABLE;
    if (!allowed.includes(delivery.status)) {
      unprocessable(
        `A delivery that is ${delivery.status.toLowerCase().replace('_', ' ')} can’t be retried`,
      );
    }
    // A fresh attempt: forget the previous invitation (it expired or was revoked).
    const reset = await this.prisma.delivery.update({
      where: { id: deliveryId },
      data: { status: 'PENDING', githubInvitationId: null, lastError: null },
      include: withContext,
    });
    if (reset.type === 'R2') await this.deliverFiles(reset);
    else if (reset.type === 'LICENSE') await this.deliverLicense(reset);
    else await this.deliverGithub(reset);
    await this.recompute(delivery.orderId);
    await this.audit.record(actor, 'delivery.retry', 'Delivery', deliveryId, {
      orderId: delivery.orderId,
      from: delivery.status,
    });
    return this.prisma.delivery.findUniqueOrThrow({ where: { id: deliveryId } });
  }

  /**
   * A manual delivery was sent by hand (license key, install…): it counts as delivered from now.
   * Also undoes a revoke, for when access was given back.
   */
  async markDelivered(deliveryId: string, actor: Actor) {
    const delivery = await this.load(deliveryId);
    if (delivery.type !== 'MANUAL') {
      unprocessable('Only deliveries sent by hand can be marked delivered');
    }
    if (!ENTITLED_ORDER.includes(delivery.order.status)) {
      unprocessable('This order is not active, so it can’t be delivered');
    }
    if (delivery.status !== 'READY') {
      await this.prisma.delivery.update({
        where: { id: deliveryId },
        data: { status: 'READY', lastError: null, deliveredAt: new Date(), revokedAt: null },
      });
      await this.recompute(delivery.orderId);
      await this.audit.record(actor, 'delivery.delivered', 'Delivery', deliveryId, {
        orderId: delivery.orderId,
        from: delivery.status,
      });
    }
    return this.prisma.delivery.findUniqueOrThrow({ where: { id: deliveryId } });
  }

  /** Checks GitHub for the invitation / access state (manual sync; webhooks do it automatically). */
  async refresh(deliveryId: string) {
    const delivery = await this.load(deliveryId);
    if (delivery.type !== 'GITHUB') return delivery;
    const owner = delivery.githubOwner;
    const repo = delivery.githubRepo;

    if (delivery.status === 'ACTION_REQUIRED' && delivery.customer.githubId) {
      await this.deliverGithub(delivery);
    } else if (owner && repo && delivery.githubLogin && this.github.mode) {
      try {
        if (delivery.status === 'INVITATION_SENT') {
          if (await this.github.hasAccess(owner, repo, delivery.githubLogin)) {
            await this.setGithub(delivery.id, 'ACCEPTED', { lastError: null });
            await this.accessReadyEmail(delivery, owner, repo);
          } else {
            const invitation = delivery.githubInvitationId
              ? await this.github.invitation(owner, repo, delivery.githubInvitationId)
              : null;
            if (!invitation || invitation.expired) {
              await this.setGithub(delivery.id, 'EXPIRED', {
                lastError: invitation
                  ? 'The invitation expired'
                  : 'The invitation was declined or cancelled',
              });
            } else {
              await this.setGithub(delivery.id, 'INVITATION_SENT');
            }
          }
        } else if (delivery.status === 'ACCEPTED') {
          if (!(await this.github.hasAccess(owner, repo, delivery.githubLogin))) {
            await this.setGithub(delivery.id, 'REVOKED', {
              lastError: 'Access was removed on GitHub',
              revokedAt: new Date(),
            });
          } else {
            await this.setGithub(delivery.id, 'ACCEPTED');
          }
        }
      } catch (error) {
        await this.prisma.delivery.update({
          where: { id: delivery.id },
          data: { lastError: (error as Error).message.slice(0, 500), lastSyncedAt: new Date() },
        });
      }
    }
    await this.recompute(delivery.orderId);
    return this.prisma.delivery.findUniqueOrThrow({ where: { id: deliveryId } });
  }

  /** Portal views call this: re-checks this customer's pending invitations, at most every 2 min. */
  async syncPending(customerId: string): Promise<void> {
    if (!this.github.mode) return;
    const stale = await this.prisma.delivery.findMany({
      where: {
        customerId,
        type: 'GITHUB',
        status: 'INVITATION_SENT',
        OR: [
          { lastSyncedAt: null },
          { lastSyncedAt: { lt: new Date(Date.now() - SYNC_INTERVAL_MS) } },
        ],
      },
      select: { id: true },
      take: 10,
    });
    for (const { id } of stale) await this.refresh(id);
  }

  /** After a customer connects GitHub: deliveries that were waiting on it continue automatically. */
  async continueForCustomer(customerId: string): Promise<void> {
    const waiting = await this.prisma.delivery.findMany({
      where: {
        customerId,
        type: 'GITHUB',
        status: { in: ['ACTION_REQUIRED', 'FAILED', 'EXPIRED'] },
        order: { status: { in: ENTITLED_ORDER } },
      },
      select: { id: true },
    });
    for (const { id } of waiting) {
      try {
        await this.retry(id, SYSTEM);
      } catch (error) {
        this.logger.warn(`Could not continue delivery ${id}: ${(error as Error).message}`);
      }
    }
  }

  /**
   * Removes access: R2 downloads stop at once; GitHub invitations are cancelled and collaborators
   * removed, unless another active order still grants the same repository.
   */
  async revoke(deliveryId: string, actor: Actor, reason: string): Promise<void> {
    const delivery = await this.load(deliveryId);
    if (delivery.status === 'REVOKED') return;
    const owner = delivery.githubOwner;
    const repo = delivery.githubRepo;

    // A key that was issued is revoked at the license server, so it stops working on the install.
    if (delivery.type === 'LICENSE' && delivery.licenseRef && delivery.licenseKeySealed) {
      try {
        await this.licenses.revoke(delivery.licenseRef, reason);
      } catch (error) {
        const message = `Revoke failed: ${(error as Error).message}`.slice(0, 500);
        await this.prisma.delivery.update({
          where: { id: delivery.id },
          data: { lastError: message },
        });
        throw new UnprocessableEntityException(message);
      }
    }
    if (delivery.type === 'GITHUB' && owner && repo && this.github.mode) {
      const stillGranted = await this.prisma.delivery.count({
        where: {
          id: { not: delivery.id },
          customerId: delivery.customerId,
          type: 'GITHUB',
          githubOwner: { equals: owner, mode: 'insensitive' },
          githubRepo: { equals: repo, mode: 'insensitive' },
          status: { in: ['INVITATION_SENT', 'ACCEPTED'] },
          order: { status: { in: ENTITLED_ORDER } },
        },
      });
      if (!stillGranted) {
        try {
          if (delivery.status === 'INVITATION_SENT' && delivery.githubInvitationId) {
            await this.github.cancelInvitation(owner, repo, delivery.githubInvitationId);
          } else if (delivery.status === 'ACCEPTED' && delivery.githubLogin) {
            await this.github.removeCollaborator(owner, repo, delivery.githubLogin);
          }
        } catch (error) {
          const message = `Revoke failed: ${(error as Error).message}`.slice(0, 500);
          await this.prisma.delivery.update({
            where: { id: delivery.id },
            data: { lastError: message },
          });
          throw new UnprocessableEntityException(message);
        }
      }
    }
    await this.prisma.delivery.update({
      where: { id: delivery.id },
      data: { status: 'REVOKED', revokedAt: new Date(), lastError: null },
    });
    await this.audit.record(actor, 'delivery.revoke', 'Delivery', deliveryId, {
      orderId: delivery.orderId,
      reason,
    });
    await this.recompute(delivery.orderId);
  }

  /** Revokes every delivery of an order (cancel / refund). Returns the ones that failed. */
  async revokeOrder(orderId: string, actor: Actor, reason: string): Promise<string[]> {
    const deliveries = await this.prisma.delivery.findMany({
      where: { orderId, status: { not: 'REVOKED' } },
      select: { id: true },
    });
    const failed: string[] = [];
    for (const { id } of deliveries) {
      try {
        await this.revoke(id, actor, reason);
      } catch {
        failed.push(id);
      }
    }
    return failed;
  }

  /** GitHub `member` webhook: a collaborator was added (invitation accepted) or removed. */
  async onMemberEvent(action: string, owner: string, repo: string, userId: string): Promise<void> {
    const where = {
      type: 'GITHUB' as const,
      githubOwner: { equals: owner, mode: 'insensitive' as const },
      githubRepo: { equals: repo, mode: 'insensitive' as const },
      githubUserId: userId,
    };
    if (action === 'added') {
      const accepted = await this.prisma.delivery.findMany({
        where: { ...where, status: { in: ['INVITATION_SENT', 'EXPIRED'] } },
        include: withContext,
      });
      for (const delivery of accepted) {
        await this.setGithub(delivery.id, 'ACCEPTED', { lastError: null });
        await this.accessReadyEmail(delivery, owner, repo);
        await this.recompute(delivery.orderId);
      }
    } else if (action === 'removed') {
      const removed = await this.prisma.delivery.findMany({
        where: { ...where, status: 'ACCEPTED' },
        select: { id: true, orderId: true },
      });
      for (const delivery of removed) {
        await this.setGithub(delivery.id, 'REVOKED', {
          lastError: 'Access was removed on GitHub',
          revokedAt: new Date(),
        });
        await this.recompute(delivery.orderId);
      }
    }
  }

  /** Order status + fulfillment status from its deliveries. Only for entitled orders. */
  async recompute(orderId: string): Promise<void> {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { deliveries: { select: { status: true } } },
    });
    if (!order || !ENTITLED_ORDER.includes(order.status)) return;
    const fulfillmentStatus = fulfillmentFor(order.deliveries.map((d) => d.status));
    const status = orderStatusFor(fulfillmentStatus);
    await this.prisma.order.update({
      where: { id: orderId },
      data: {
        fulfillmentStatus,
        status,
        completedAt: status === 'COMPLETED' ? (order.completedAt ?? new Date()) : null,
      },
    });
  }
}
