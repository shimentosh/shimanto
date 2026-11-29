import { type ProductReviews, ProductReviewsSchema } from '@shimanto/types';

/** Cache tags the API refreshes when a review is approved, hidden or edited (see ReviewsService). */
export const reviewTags = (slug: string) => ['reviews', `reviews:${slug}`];

const EMPTY: ProductReviews = { count: 0, average: null, reviews: [] };

/**
 * A product's approved reviews. Never throws: with no API, a slow one or a bad answer, the page
 * just shows no reviews.
 */
export async function getProductReviews(slug: string): Promise<ProductReviews> {
  const apiUrl = process.env.API_URL;
  if (!apiUrl || !/^[a-z0-9-]{1,120}$/.test(slug)) return EMPTY;
  try {
    const res = await fetch(`${apiUrl.replace(/\/+$/, '')}/v1/products/${slug}/reviews`, {
      next: { tags: reviewTags(slug), revalidate: 3600 },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return EMPTY;
    const parsed = ProductReviewsSchema.safeParse(await res.json());
    return parsed.success ? parsed.data : EMPTY;
  } catch {
    return EMPTY;
  }
}
