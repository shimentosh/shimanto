'use client';

import { Icon, cn } from '@shimanto/ui';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';

/**
 * One row of cards that slides sideways: three at a time on desktop, a peek of the next on
 * phones, with arrows to move a screenful. Keeps a long list of cards to one row of height.
 */
export function CardRail({
  children,
  labels,
  className,
}: {
  children: ReactNode;
  labels: { prev: string; next: string };
  className?: string;
}) {
  const ref = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdge({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure]);

  const move = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.95, behavior: 'smooth' });
  };

  const arrow =
    'grid size-11 place-items-center rounded-full bg-white/[0.06] ring-1 ring-white/15 transition hover:bg-white/[0.12] disabled:pointer-events-none disabled:opacity-30';

  return (
    <div className={className}>
      <ul
        ref={ref}
        onScroll={measure}
        className="cos-rail -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 md:mx-0 md:scroll-px-0 md:gap-4 md:px-0 [&>*]:w-[72%] [&>*]:shrink-0 [&>*]:snap-start sm:[&>*]:w-[44%] md:[&>*]:w-[calc((100%-2rem)/3)]"
      >
        {children}
      </ul>
      <div
        className={cn(
          'mt-5 hidden justify-end gap-2 md:flex',
          edge.start && edge.end && 'md:hidden',
        )}
      >
        <button
          type="button"
          aria-label={labels.prev}
          disabled={edge.start}
          onClick={() => move(-1)}
          className={arrow}
        >
          <Icon name="arrowLeft" className="size-5" />
        </button>
        <button
          type="button"
          aria-label={labels.next}
          disabled={edge.end}
          onClick={() => move(1)}
          className={arrow}
        >
          <Icon name="arrowRight" className="size-5" />
        </button>
      </div>
    </div>
  );
}
