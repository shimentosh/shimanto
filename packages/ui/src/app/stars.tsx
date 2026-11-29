'use client';

import { useState } from 'react';
import { cn } from '../lib/cn';

const STAR =
  'M12 2.6l2.82 5.72 6.31.92-4.57 4.45 1.08 6.29L12 17.01l-5.64 2.97 1.08-6.29L2.87 9.24l6.31-.92L12 2.6z';

function Star({ on, className }: { on: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn('shrink-0', className)}>
      <path
        d={STAR}
        className={on ? 'fill-spark stroke-spark' : 'fill-none stroke-current opacity-30'}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A star rating, read-only. `label` is what a screen reader hears ("4 out of 5 stars"). */
export function Stars({
  rating,
  label,
  className,
  starClassName = 'size-4',
}: {
  rating: number;
  label?: string;
  className?: string;
  starClassName?: string;
}) {
  const filled = Math.round(rating);
  return (
    <span
      role="img"
      aria-label={label ?? `${rating} out of 5 stars`}
      className={cn('inline-flex items-center gap-0.5', className)}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} on={n <= filled} className={starClassName} />
      ))}
    </span>
  );
}

/** Pick 1 to 5 stars: a radio group, so keyboards and screen readers get it for free. */
export function StarInput({
  value,
  onChange,
  name = 'rating',
  label = 'Rating',
  className,
}: {
  value: number;
  onChange: (rating: number) => void;
  name?: string;
  label?: string;
  className?: string;
}) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <fieldset className={cn('inline-flex', className)} onMouseLeave={() => setHover(0)}>
      <legend className="sr-only">{label}</legend>
      {[1, 2, 3, 4, 5].map((n) => (
        <label
          key={n}
          className="cursor-pointer rounded-md p-0.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1"
          onMouseEnter={() => setHover(n)}
        >
          <input
            type="radio"
            name={name}
            value={n}
            checked={value === n}
            onChange={() => onChange(n)}
            className="sr-only"
          />
          <span className="sr-only">{`${n} out of 5`}</span>
          <Star on={n <= shown} className="size-7" />
        </label>
      ))}
    </fieldset>
  );
}
