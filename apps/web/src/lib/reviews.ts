import { type ProductReviews, ProductReviewsSchema } from '@shimanto/types';
import { getApiJson } from './server-api';

/** Cache tags the API refreshes when a review is approved, hidden or edited (see ReviewsService). */
export const reviewTags = (slug: string) => ['reviews', `reviews:${slug}`];

const EMPTY: ProductReviews = { count: 0, average: null, reviews: [] };

/**
 * A product's approved reviews. Never throws: with no API, a slow one or a bad answer, the page
 * just shows no reviews.
 */
export async function getProductReviews(slug: string): Promise<ProductReviews> {
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) return EMPTY;
  const data = await getApiJson(`/v1/products/${slug}/reviews`, {
    tags: reviewTags(slug),
    revalidate: 3600,
  });
  const parsed = ProductReviewsSchema.safeParse(data);
  return parsed.success ? parsed.data : EMPTY;
}
