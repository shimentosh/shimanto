import { FeedHeading } from '@/components/feed/feed';
import { getProductReviews } from '@/lib/reviews';
import { ReviewGrid, ReviewSummary, englishReviewLabels } from './review-list';

/**
 * Approved reviews: from customers who own the product ("Verified buyer") and real reviews given
 * elsewhere that an admin added ("via Facebook"). Renders nothing until there's at least one, so a
 * new product never shows an empty "Reviews" block.
 */
export async function ProductReviews({ slug }: { slug: string }) {
  const data = await getProductReviews(slug);
  if (data.count === 0) return null;
  return (
    <section aria-labelledby="reviews-title">
      <FeedHeading id="reviews-title">What people say</FeedHeading>
      <div className="border-ink/10 grid gap-3 border-b px-4 py-4">
        <ReviewSummary
          data={data}
          labels={englishReviewLabels}
          className="rounded-2xl p-4 md:p-5 [&>div:first-child>p:first-child]:text-[40px]"
        />
        <ReviewGrid
          reviews={data.reviews}
          labels={englishReviewLabels}
          className="columns-1 md:columns-1 xl:columns-1 [&>figure]:mb-3 [&>figure]:rounded-2xl [&>figure]:p-4 md:[&>figure]:p-5"
        />
      </div>
    </section>
  );
}
