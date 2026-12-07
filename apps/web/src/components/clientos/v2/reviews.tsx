/* eslint-disable @next/next/no-img-element -- small pre-sized portraits */
import { Icon, cn } from '@shimanto/ui';
import { HoverClip } from '@/components/content-os/media';
import type { Rating, Review } from '@/content/clientos-bd-v2';

/**
 * Stand-ins that show where reviews go while there are none yet: development only, each one
 * marked "Sample", never real names or faces. The page shows them only when `reviews.list` is
 * empty and it runs in development; production shows the real list or nothing.
 */
export const SAMPLE_REVIEWS: Review[] = [
  {
    name: 'Sample reviewer',
    role: 'Agency owner',
    place: 'Dhaka',
    quote: 'A real buyer’s words go here: what changed after they moved their clients to ClientOS.',
    highlight: 'what changed',
    stars: 5,
    source: 'Facebook',
  },
  {
    name: 'Sample reviewer',
    role: 'Studio founder',
    place: 'Chattogram',
    quote: 'One short line about the result, in their own words.',
    highlight: 'the result',
    stars: 5,
    source: 'Google',
  },
  {
    name: 'Sample reviewer',
    role: 'Freelancer',
    place: 'Sylhet',
    quote:
      'A longer review can run three or four lines: the problem before, how setup went, and the one thing they would tell another agency.',
    highlight: 'how setup went',
    stars: 5,
    source: 'WhatsApp',
  },
  {
    name: 'Sample reviewer',
    role: 'Marketing agency',
    place: 'Dhaka',
    quote: 'A line about the monthly bill they no longer pay.',
    highlight: 'no longer pay',
    stars: 5,
    source: 'Email',
  },
  {
    name: 'Sample reviewer',
    role: 'Web studio',
    place: 'Khulna',
    quote: 'A line about what their clients noticed first.',
    highlight: 'their clients noticed',
    stars: 5,
    source: 'Facebook',
  },
];

/** Five green squares with a star in each, the last part-filled for a rating like 4.6. */
export function Stars({ value = 5, className }: { value?: number; className?: string }) {
  return (
    <span
      role="img"
      aria-label={`${value} out of 5 stars`}
      className={cn('inline-flex gap-[3px]', className)}
    >
      {Array.from({ length: 5 }, (_, i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <span
            key={i}
            className="relative grid size-[18px] place-items-center overflow-hidden rounded-[3px] bg-white/15"
          >
            <span
              className="absolute inset-y-0 left-0 bg-[#35f58a]"
              style={{ width: `${fill * 100}%` }}
            />
            <span className="relative text-[12px] leading-none text-[#0E0F0C]">★</span>
          </span>
        );
      })}
    </span>
  );
}

/** A dashed "Sample" tag on a stand-in. */
function SampleTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'rounded-[5px] px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-[#F4E311] uppercase outline-1 outline-[#F4E311]/50 outline-dashed',
        className,
      )}
    >
      Sample
    </span>
  );
}

/** The quote with its key phrase picked out. */
function Quote({ review, className }: { review: Review; className?: string }) {
  const at = review.highlight ? review.quote.indexOf(review.highlight) : -1;
  return (
    <p className={className}>
      “
      {at < 0 ? (
        review.quote
      ) : (
        <>
          {review.quote.slice(0, at)}
          <mark className="rounded-[5px] bg-[#2E9BF7]/18 [box-decoration-break:clone] px-1 text-[#cfe7ff]">
            {review.highlight}
          </mark>
          {review.quote.slice(at + (review.highlight?.length ?? 0))}
        </>
      )}
      ”
    </p>
  );
}

/** Their photo, or their initials in a ring. */
function Face({ review, className }: { review: Review; className?: string }) {
  return review.photo ? (
    <img
      src={review.photo}
      alt=""
      width={40}
      height={40}
      loading="lazy"
      className={cn('size-10 shrink-0 rounded-full object-cover ring-2 ring-white/15', className)}
    />
  ) : (
    <span
      aria-hidden="true"
      className={cn(
        'grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#35f58a]/30 to-[#2E9BF7]/30 text-sm font-semibold ring-2 ring-white/15',
        className,
      )}
    >
      {review.name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')}
    </span>
  );
}

/** Who said it: face, name, role and where it was posted. */
function Byline({ review }: { review: Review }) {
  return (
    <div className="flex items-center gap-3">
      <Face review={review} />
      <div className="min-w-0">
        <p className="truncate font-medium">{review.name}</p>
        <p className="text-ink-soft truncate text-[13px]">
          {[review.role, review.place].filter(Boolean).join(' · ')}
          {review.source && (
            <>
              {' · on '}
              {review.href ? (
                <a
                  href={review.href}
                  target="_blank"
                  rel="noopener"
                  className="underline-offset-2 hover:text-[#F3EFE4] hover:underline"
                >
                  {review.source}
                </a>
              ) : (
                review.source
              )}
            </>
          )}
        </p>
      </div>
    </div>
  );
}

/** A written review: stars, the quote, who said it. */
export function ReviewCard({
  review,
  sample,
  verified,
  className,
}: {
  review: Review;
  sample?: boolean;
  /** The words on the "verified buyer" badge. */
  verified: string;
  className?: string;
}) {
  return (
    <figure
      className={cn(
        'flex flex-col rounded-[20px] bg-[#0c0c0d] p-5 ring-1 md:p-6',
        sample ? 'ring-0 outline-1 outline-[#F4E311]/35 outline-dashed' : 'ring-white/[0.08]',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <Stars value={review.stars ?? 5} />
        {sample ? (
          <SampleTag />
        ) : (
          review.verified && (
            <span className="flex items-center gap-1.5 text-xs font-medium text-[#4ade80]">
              <span className="grid size-3.5 place-items-center rounded-full ring-1 ring-current">
                <Icon name="check" className="size-2.5" />
              </span>
              {verified}
            </span>
          )
        )}
      </div>
      <blockquote className="mt-4 flex-1">
        <Quote review={review} className="text-[16px] leading-relaxed font-medium text-[#f4f4f5]" />
      </blockquote>
      <figcaption className="mt-5">
        <Byline review={review} />
      </figcaption>
    </figure>
  );
}

/** A filmed review, standing tall: plays on hover, opens full screen, quote and name over it. */
export function VideoReviewCard({
  review,
  sample,
  closeLabel,
}: {
  review: Review;
  sample?: boolean;
  closeLabel: string;
}) {
  return (
    <figure
      className={cn(
        'relative isolate aspect-[9/14] overflow-hidden rounded-[24px] bg-[#0c0c0d] ring-1',
        sample ? 'ring-0 outline-1 outline-[#F4E311]/35 outline-dashed' : 'ring-white/[0.08]',
      )}
    >
      {review.video ? (
        <HoverClip
          video={review.video.src}
          poster={review.video.poster}
          full={review.video.full ?? review.video.src}
          title={`${review.name}: ${review.quote}`}
          aspect="9:16"
          closeLabel={closeLabel}
          className="absolute inset-0 size-full [&_video]:size-full [&_video]:object-cover"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_35%,rgba(53,245,138,0.18),transparent_60%)]"
        >
          <span className="grid size-14 place-items-center rounded-full bg-white/15 ring-1 ring-white/25 backdrop-blur">
            <Icon name="play" className="size-6" />
          </span>
        </div>
      )}
      {review.source && (
        <span className="pointer-events-none absolute top-3.5 left-3.5 rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/15 backdrop-blur">
          {review.source}
        </span>
      )}
      <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-5 pt-16">
        {sample && <SampleTag className="mb-3 inline-block" />}
        <Quote review={review} className="text-[17px] leading-snug font-medium text-white" />
        <p className="mt-3 font-medium text-white">{review.name}</p>
        <p className="text-[13px] text-white/70">
          {[review.role, review.place].filter(Boolean).join(' · ')}
        </p>
      </figcaption>
    </figure>
  );
}

/** The rating in one pill: the stars and the score. */
export function RatingPill({ rating, className }: { rating: Rating; className?: string }) {
  return (
    <span
      className={cn(
        'rounded-pill inline-flex items-center gap-2 bg-black/30 py-2 pr-4 pl-2.5 text-sm ring-1 ring-white/15 backdrop-blur',
        className,
      )}
    >
      <Stars value={Number(rating.score)} className="[&>span]:size-4" />
      <strong className="font-semibold text-white">{rating.score}</strong>
    </span>
  );
}
