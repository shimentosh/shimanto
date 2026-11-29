import { Stars } from '@shimanto/ui';
import { Section, SectionTitle } from '@/components/page/section';
import { getProductReviews } from '@/lib/reviews';

const date = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric' });

/**
 * Approved reviews from customers who own the product. Renders nothing until there's at least
 * one, so a new product never shows an empty "Reviews" block.
 */
export async function ProductReviews({ slug }: { slug: string }) {
  const { count, average, reviews } = await getProductReviews(slug);
  if (count === 0) return null;
  return (
    <Section divided labelledBy="reviews-title">
      <SectionTitle
        id="reviews-title"
        eyebrow="Reviews"
        title="From people who bought it."
        action={
          average !== null && (
            <p className="flex items-center gap-2.5">
              <Stars rating={average} label={`Rated ${average} out of 5`} />
              <span className="font-medium">{average.toFixed(1)}</span>
              <span className="text-ink-soft text-sm">
                · {count} {count === 1 ? 'review' : 'reviews'}
              </span>
            </p>
          )
        }
      />
      <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {reviews.map((review) => (
          <li key={review.id} className="ring-ink/10 flex flex-col rounded-2xl p-6 ring-1">
            <Stars rating={review.rating} />
            <blockquote className="mt-4 flex-1 leading-relaxed whitespace-pre-line">
              {review.body}
            </blockquote>
            <p className="mt-5 font-medium">{review.displayName}</p>
            <p className="text-ink-soft text-sm">
              {review.headline ? `${review.headline} · ` : ''}
              {date.format(new Date(review.date))}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
