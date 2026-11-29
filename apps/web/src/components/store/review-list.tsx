import type { ProductReviews, PublicReview } from '@shimanto/types';
import { Icon, Stars, cn } from '@shimanto/ui';
import { PlatformMark } from '@/components/page/social-icon';

export interface ReviewLabels {
  /** "Verified buyer" */
  verified: string;
  /** "via {source}" */
  via: string;
  /** "Based on {count} reviews" */
  basedOn: string;
  /** "Based on 1 review" */
  basedOnOne: string;
  /** Locale for dates and numbers, e.g. "en" or "bn-BD". */
  locale: string;
}

export const englishReviewLabels: ReviewLabels = {
  verified: 'Verified buyer',
  via: 'via {source}',
  basedOn: 'Based on {count} reviews',
  basedOnOne: 'Based on 1 review',
  locale: 'en',
};

/** Sources that get their platform's logo on the "via …" label. */
const SOURCE_MARKS = ['YouTube', 'Instagram', 'Facebook', 'TikTok', 'X', 'LinkedIn', 'Threads'];

// Soft, distinct avatar colors; a name always gets the same one.
const AVATARS = [
  'bg-[#2E9BF7]/20 text-[#7cc0ff]',
  'bg-[#3DDC84]/20 text-[#7fe9ad]',
  'bg-[#F5B83D]/20 text-[#f7cf7a]',
  'bg-[#E85D75]/20 text-[#f297a8]',
  'bg-[#A78BFA]/20 text-[#c4b2fc]',
  'bg-[#D97757]/20 text-[#efa98f]',
];

function initials(name: string) {
  const parts = name
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .trim()
    .split(/\s+/);
  return (
    (parts[0]?.[0] ?? '') + (parts.length > 1 ? (parts.at(-1)?.[0] ?? '') : '')
  ).toUpperCase();
}

function colorFor(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return AVATARS[Math.abs(h) % AVATARS.length]!;
}

/** Big average, stars, and a bar per star level. */
export function ReviewSummary({
  data,
  labels,
  className,
}: {
  data: ProductReviews;
  labels: ReviewLabels;
  className?: string;
}) {
  if (data.average === null) return null;
  const number = new Intl.NumberFormat(labels.locale);
  const counts = data.breakdown ?? [0, 0, 0, 0, 0];
  const max = Math.max(1, ...counts);
  const basedOn = (data.count === 1 ? labels.basedOnOne : labels.basedOn).replace(
    '{count}',
    number.format(data.count),
  );
  return (
    <div className={cn('rounded-card bg-ink/[0.03] ring-ink/10 p-6 ring-1 md:p-7', className)}>
      <div className="flex items-end gap-3">
        <p className="text-6xl leading-none font-medium tracking-[-0.05em] tabular-nums">
          {number.format(Number(data.average.toFixed(1)))}
        </p>
        <div className="pb-1">
          <Stars rating={data.average} starClassName="size-5" label={basedOn} />
          <p className="text-ink-soft mt-1 text-sm">{basedOn}</p>
        </div>
      </div>
      {data.breakdown && (
        <ul className="mt-6 grid gap-2" aria-hidden="true">
          {[5, 4, 3, 2, 1].map((stars) => {
            const n = counts[stars - 1] ?? 0;
            return (
              <li key={stars} className="flex items-center gap-3 text-sm">
                <span className="text-ink-soft flex w-7 items-center gap-1 tabular-nums">
                  {number.format(stars)}
                  <span className="text-[11px] text-[#F5B83D]">★</span>
                </span>
                <span className="bg-ink/10 h-2 flex-1 overflow-hidden rounded-full">
                  <span
                    className="block h-full rounded-full bg-[#F5B83D]"
                    style={{ width: `${(n / max) * 100}%` }}
                  />
                </span>
                <span className="text-ink-soft w-7 text-right tabular-nums">
                  {number.format(n)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Badge({ review, labels }: { review: PublicReview; labels: ReviewLabels }) {
  if (review.verified) {
    return (
      <span className="rounded-pill bg-build/15 text-build inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium">
        <Icon name="check" className="size-3" />
        {labels.verified}
      </span>
    );
  }
  if (!review.source) return null;
  const platform = SOURCE_MARKS.find((p) => p.toLowerCase() === review.source!.toLowerCase());
  return (
    <span className="rounded-pill bg-ink/[0.06] text-ink-soft inline-flex items-center gap-1 px-2 py-0.5 text-xs">
      {platform ? (
        <PlatformMark platform={platform} className="size-3" />
      ) : (
        <Icon name={/mail/i.test(review.source) ? 'mail' : 'chat'} className="size-3" />
      )}
      {labels.via.replace('{source}', review.source)}
    </span>
  );
}

/** One review: who, a badge (verified buyer or where it was given), stars, date, the words. */
export function ReviewCard({ review, labels }: { review: PublicReview; labels: ReviewLabels }) {
  const date = new Intl.DateTimeFormat(labels.locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return (
    <figure className="rounded-card bg-ink/[0.03] ring-ink/10 relative mb-4 break-inside-avoid p-6 ring-1 md:p-7">
      <span
        aria-hidden="true"
        className="text-ink/[0.07] pointer-events-none absolute top-3 right-5 font-serif text-7xl leading-none"
      >
        “
      </span>
      <div className="flex items-center justify-between gap-3">
        <Stars rating={review.rating} />
        <time dateTime={review.date} className="text-ink-soft text-xs tabular-nums">
          {date.format(new Date(review.date))}
        </time>
      </div>
      <blockquote className="mt-4 text-[17px] leading-relaxed whitespace-pre-line">
        {review.body}
      </blockquote>
      <figcaption className="mt-6 flex items-center gap-3">
        <span
          aria-hidden="true"
          className={cn(
            'grid size-10 shrink-0 place-items-center rounded-full text-sm font-semibold',
            colorFor(review.displayName),
          )}
        >
          {initials(review.displayName) || '★'}
        </span>
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-medium">{review.displayName}</span>
            <Badge review={review} labels={labels} />
          </span>
          {review.headline && (
            <span className="text-ink-soft block truncate text-sm">{review.headline}</span>
          )}
        </span>
      </figcaption>
    </figure>
  );
}

/** Reviews in a masonry of cards: short and long ones sit together without gaps. */
export function ReviewGrid({
  reviews,
  labels,
  className,
}: {
  reviews: PublicReview[];
  labels: ReviewLabels;
  className?: string;
}) {
  return (
    <div className={cn('columns-1 gap-4 md:columns-2 xl:columns-3', className)}>
      {reviews.map((review) => (
        <ReviewCard key={review.id} review={review} labels={labels} />
      ))}
    </div>
  );
}
