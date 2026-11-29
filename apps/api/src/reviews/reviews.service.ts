import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type {
  AdminReview,
  CustomerReview,
  Page,
  ProductReviews,
  ReviewInput,
  ReviewStatus,
} from '@shimanto/types';
import { type Actor, AuditService } from '../audit/audit.service.js';
import { ENTITLED_ORDER } from '../commerce/status.js';
import { cursorArgs, paginate } from '../common/cursor.js';
import type { Prisma, ProductReview } from '../generated/prisma/client.js';
import { JobsService } from '../jobs/jobs.types.js';
import { PrismaService } from '../prisma/prisma.service.js';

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
    const [rows, stats] = await Promise.all([
      this.prisma.productReview.findMany({
        where,
        orderBy: [{ approvedAt: 'desc' }, { createdAt: 'desc' }],
        take: PUBLIC_LIMIT,
      }),
      this.prisma.productReview.aggregate({ where, _count: true, _avg: { rating: true } }),
    ]);
    const average = stats._avg.rating;
    return {
      count: stats._count,
      average: average === null ? null : Math.round(average * 10) / 10,
      reviews: rows.map((r) => ({
        id: r.id,
        rating: r.rating,
        body: r.body,
        displayName: r.displayName,
        headline: r.headline,
        date: (r.approvedAt ?? r.createdAt).toISOString(),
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

  private refresh(slug: string) {
    return this.jobs.enqueue('web.revalidate', { tags: reviewTags(slug) });
  }
}
