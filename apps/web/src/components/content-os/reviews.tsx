import { Stars } from '@shimanto/ui';
import { Section } from '@/components/page/section';
import type { ContentOsCopy, ContentOsLocale } from '@/content/content-os';
import { getProductReviews } from '@/lib/reviews';
import { Headline } from './parts';

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const digits = (value: string, lang: ContentOsLocale) =>
  lang === 'bn' ? value.replace(/\d/g, (d) => BN_DIGITS[Number(d)]!) : value;

/**
 * Reviews of this market's Content OS product, written by customers in the portal and approved in
 * the admin. Renders nothing while there are none, so the sales page never shows an empty block.
 */
export async function ContentOsReviews({
  slug,
  copy,
  lang,
}: {
  slug: string;
  copy: ContentOsCopy['reviews'];
  lang: ContentOsLocale;
}) {
  const { count, average, reviews } = await getProductReviews(slug);
  if (count === 0) return null;
  const date = new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en', {
    month: 'short',
    year: 'numeric',
  });
  const summary =
    average === null
      ? null
      : digits(
          (count === 1 ? copy.one : copy.summary)
            .replaceAll('{average}', average.toFixed(1))
            .replaceAll('{count}', String(count)),
          lang,
        );

  return (
    <Section divided labelledBy="cos-reviews" id="reviews" className="scroll-mt-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <Headline
          compact
          id="cos-reviews"
          eyebrow={copy.eyebrow}
          icon="heart"
          tone="idea"
          title={copy.title}
          rest={copy.rest}
        />
        {average !== null && summary && (
          <p className="flex items-center gap-2.5">
            <Stars rating={average} label={summary} starClassName="size-5" />
            <span className="text-ink-soft text-[15px]">{summary}</span>
          </p>
        )}
      </div>
      <ul className="mt-8 grid gap-3 md:mt-12 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
        {reviews.slice(0, 6).map((review) => (
          <li
            key={review.id}
            className="rounded-card flex flex-col bg-white/[0.03] p-6 ring-1 ring-white/10 md:p-7"
          >
            <Stars rating={review.rating} />
            <blockquote className="mt-4 flex-1 text-[17px] leading-relaxed whitespace-pre-line">
              {review.body}
            </blockquote>
            <p className="mt-6 font-medium">{review.displayName}</p>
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
