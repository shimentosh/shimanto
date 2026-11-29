import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type {
  AdminReview,
  AdminReviewInputSchema,
  AdminReviewUpdateSchema,
  CustomerReview,
  Page,
  ProductReviews,
  ReviewInput,
  ReviewStatus,
} from '@shimanto/types';
import type { z } from 'zod';
import { type Actor, AuditService } from '../audit/audit.service.js';
import { ENTITLED_ORDER } from '../commerce/status.js';
import { cursorArgs, paginate } from '../common/cursor.js';
import type { Prisma, ProductReview } from '../generated/prisma/client.js';
import { JobsService } from '../jobs/jobs.types.js';
import { PrismaService } from '../prisma/prisma.service.js';

type AdminReviewInputOut = z.output<typeof AdminReviewInputSchema>;
type AdminReviewUpdateOut = z.output<typeof AdminReviewUpdateSchema>;

/** How many approved reviews a product page gets; the count and average cover all of them. */
const PUBLIC_LIMIT = 30;

/** Cache tags the web app reads reviews under (see `reviewTags` in the web app). */
export const reviewTags = (slug: string) => ['reviews', `reviews:${slug}`];

export function toCustomerReview(r: ProductReview): CustomerReview {
  return {
    id: r.id,
    rating: r.rating,
    body: r.body,
    displayName: r.displayName,
    headline: r.headline,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

const adminInclude = {
  product: { select: { id: true, name: true, slug: true } },
  customer: { select: { id: true, email: true, name: true } },
} satisfies Prisma.ProductReviewInclude;
type AdminRow = Prisma.ProductReviewGetPayload<{ include: typeof adminInclude }>;

function toAdminReview(r: AdminRow): AdminReview {
  return {
    ...toCustomerReview(r),
    approvedAt: r.approvedAt?.toISOString() ?? null,
    product: r.product,
    customer: r.customer,
    source: r.source,
  };
}

/**
 * Product reviews: written in the portal by customers who own the product, approved in the admin,
 * shown on the product's pages. Every change that affects what's public refreshes those pages.
 */
@Injectable()
export class ReviewsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jobs: JobsService,
    private readonly audit: AuditService,
  ) {}

  // ───────────── Customer ─────────────

  /** Write or edit the customer's review. Either way it waits for approval again. */
  async upsert(
    customerId: string,
    productId: string,
    input: Omit<ReviewInput, 'rating'> & { rating: number },
  ): Promise<CustomerReview> {
    await this.assertOwns(customerId, productId);
    const before = await this.prisma.productReview.findUnique({
      where: { productId_customerId: { productId, customerId } },
      include: { product: { select: { slug: true } } },
    });
    const data = {
      rating: input.rating,
      body: input.body,
      displayName: input.displayName,
      headline: input.headline ?? null,
      status: 'PENDING' as const,
      approvedAt: null,
    };
    const review = await this.prisma.productReview.upsert({
      where: { productId_customerId: { productId, customerId } },
      create: { productId, customerId, ...data },
      update: data,
    });
    // An approved review that changes leaves the site until it's approved again.
    if (before?.status === 'APPROVED') await this.refresh(before.product.slug);
    return toCustomerReview(review);
  }

  async remove(customerId: string, productId: string): Promise<void> {
    const review = await this.prisma.productReview.findUnique({
      where: { productId_customerId: { productId, customerId } },
      include: { product: { select: { slug: true } } },
    });
    if (!review) throw new NotFoundException('Review not found');
    await this.prisma.productReview.delete({ where: { id: review.id } });
    if (review.status === 'APPROVED') await this.refresh(review.product.slug);
  }

  /** Only a customer with a paid order for the product can review it. */
  private async assertOwns(customerId: string, productId: string) {
    const owned = await this.prisma.orderItem.findFirst({
      where: { productId, order: { customerId, status: { in: ENTITLED_ORDER } } },
      select: { id: true },
    });
    if (!owned) throw new ForbiddenException('You can only review products you own');
  }

  // ───────────── Public ─────────────

  async forProduct(slug: string): Promise<ProductReviews> {
    const where = { product: { slug }, status: 'APPROVED' as const };
    const [rows, stats, byRating] = await Promise.all([
      this.prisma.productReview.findMany({
        where,
        orderBy: [{ approvedAt: 'desc' }, { createdAt: 'desc' }],
        take: PUBLIC_LIMIT,
      }),
      this.prisma.productReview.aggregate({ where, _count: true, _avg: { rating: true } }),
      this.prisma.productReview.groupBy({ by: ['rating'], where, _count: true }),
    ]);
    const average = stats._avg.rating;
    const breakdown = [1, 2, 3, 4, 5].map(
      (stars) => byRating.find((g) => g.rating === stars)?._count ?? 0,
    );
    return {
      count: stats._count,
      average: average === null ? null : Math.round(average * 10) / 10,
      breakdown,
      reviews: rows.map((r) => ({
        id: r.id,
        rating: r.rating,
        body: r.body,
        displayName: r.displayName,
        headline: r.headline,
        date: (r.approvedAt ?? r.createdAt).toISOString(),
        // Only portal reviews come from a customer who owns the product.
        verified: r.customerId !== null,
        source: r.source,
      })),
    };
  }

  // ───────────── Admin ─────────────

  async list(query: {
    status?: ReviewStatus;
    q?: string;
    limit: number;
    cursor?: string;
  }): Promise<Page<AdminReview>> {
    const q = query.q?.trim();
    const rows = await this.prisma.productReview.findMany({
      where: {
        status: query.status,
        ...(q
          ? {
              OR: [
                { body: { contains: q, mode: 'insensitive' } },
                { displayName: { contains: q, mode: 'insensitive' } },
                { customer: { email: { contains: q, mode: 'insensitive' } } },
                { product: { name: { contains: q, mode: 'insensitive' } } },
              ],
            }
          : {}),
      },
      include: adminInclude,
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      ...cursorArgs(query.limit, query.cursor),
    });
    const page = paginate(rows, query.limit);
    return { items: page.items.map(toAdminReview), nextCursor: page.nextCursor };
  }

  pendingCount(): Promise<number> {
    return this.prisma.productReview.count({ where: { status: 'PENDING' } });
  }

  async setStatus(id: string, status: ReviewStatus, actor: Actor): Promise<AdminReview> {
    const before = await this.prisma.productReview.findUnique({ where: { id } });
    if (!before) throw new NotFoundException('Review not found');
    const review = await this.prisma.productReview.update({
      where: { id },
      data: {
        status,
        approvedAt: status === 'APPROVED' ? (before.approvedAt ?? new Date()) : before.approvedAt,
      },
      include: adminInclude,
    });
    await this.audit.record(actor, 'review.status', 'ProductReview', id, {
      from: before.status,
      to: status,
    });
    // Public pages change when a review goes on or comes off the site.
    if (before.status === 'APPROVED' || status === 'APPROVED') {
      await this.refresh(review.product.slug);
    }
    return toAdminReview(review);
  }

  /**
   * Adds a real review someone gave elsewhere (Facebook, WhatsApp…). No customer, so it's never
   * "verified"; its date is the day it was given, which also orders it among the others.
   */
  async addReview(input: AdminReviewInputOut, actor: Actor): Promise<AdminReview> {
    const product = await this.prisma.product.findUnique({
      where: { id: input.productId },
      select: { id: true },
    });
    if (!product) throw new NotFoundException('Product not found');
    const given = input.date ? new Date(input.date) : new Date();
    const review = await this.prisma.productReview.create({
      data: {
        productId: product.id,
        rating: input.rating,
        body: input.body,
        displayName: input.displayName,
        headline: input.headline ?? null,
        source: input.source,
        status: input.status,
        createdAt: given,
        approvedAt: input.status === 'APPROVED' ? given : null,
      },
      include: adminInclude,
    });
    await this.audit.record(actor, 'review.add', 'ProductReview', review.id, {
      product: review.product.slug,
      source: input.source,
    });
    if (review.status === 'APPROVED') await this.refresh(review.product.slug);
    return toAdminReview(review);
  }

  /** Status for any review; wording, name, source and date only for reviews an admin added. */
  async update(id: string, input: AdminReviewUpdateOut, actor: Actor): Promise<AdminReview> {
    const { status, ...content } = input;
    const edits = Object.fromEntries(Object.entries(content).filter(([, v]) => v !== undefined));
    if (Object.keys(edits).length) {
      const before = await this.prisma.productReview.findUnique({ where: { id } });
      if (!before) throw new NotFoundException('Review not found');
      if (before.customerId) {
        throw new ForbiddenException(
          'A customer wrote this review, so only its status can change. Hide it instead of editing it.',
        );
      }
      const given = edits.date ? new Date(edits.date as string) : undefined;
      const review = await this.prisma.productReview.update({
        where: { id },
        data: {
          rating: input.rating,
          body: input.body,
          displayName: input.displayName,
          headline: input.headline === undefined ? undefined : (input.headline ?? null),
          source: input.source,
          ...(given
            ? { createdAt: given, ...(before.approvedAt ? { approvedAt: given } : {}) }
            : {}),
        },
        include: adminInclude,
      });
      await this.audit.record(actor, 'review.edit', 'ProductReview', id, {
        fields: Object.keys(edits),
      });
      if (review.status === 'APPROVED') await this.refresh(review.product.slug);
    }
    if (status) return this.setStatus(id, status, actor);
    const review = await this.prisma.productReview.findUnique({
      where: { id },
      include: adminInclude,
    });
    if (!review) throw new NotFoundException('Review not found');
    return toAdminReview(review);
  }

  /** Deletes a review an admin added. Customers' reviews can only be hidden. */
  async deleteAdded(id: string, actor: Actor): Promise<void> {
    const review = await this.prisma.productReview.findUnique({
      where: { id },
      include: { product: { select: { slug: true } } },
    });
    if (!review) throw new NotFoundException('Review not found');
    if (review.customerId) {
      throw new ForbiddenException('A customer wrote this review. Hide it instead of deleting it.');
    }
    await this.prisma.productReview.delete({ where: { id } });
    await this.audit.record(actor, 'review.delete', 'ProductReview', id, {
      product: review.product.slug,
    });
    if (review.status === 'APPROVED') await this.refresh(review.product.slug);
  }

  private refresh(slug: string) {
    return this.jobs.enqueue('web.revalidate', { tags: reviewTags(slug) });
  }
}
