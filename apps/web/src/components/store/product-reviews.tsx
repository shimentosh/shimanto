import { Section, SectionTitle } from '@/components/page/section';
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
    <Section divided labelledBy="reviews-title">
      <SectionTitle id="reviews-title" eyebrow="Reviews" title="What people say." />
      <div className="mt-10 grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start lg:gap-8">
        <ReviewSummary data={data} labels={englishReviewLabels} className="lg:sticky lg:top-24" />
        <ReviewGrid
          reviews={data.reviews}
          labels={englishReviewLabels}
          className="md:columns-2 xl:columns-2"
        />
      </div>
    </Section>
  );
}
