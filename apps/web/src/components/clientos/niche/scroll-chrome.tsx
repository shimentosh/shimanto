'use client';

import { cn } from '@shimanto/ui';
import { type ReactNode, useEffect, useState } from 'react';

/** How far down the page before the header may hide; above this it always shows. */
const TOP = 120;

/**
 * True while the reader is scrolling down the page (past the top), false once they scroll up.
 * Small moves under `threshold` pixels are ignored, so a shaky trackpad doesn't flicker it.
 */
export function useScrollingDown(threshold = 8) {
  const [down, setDown] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        if (y <= TOP) {
          setDown(false);
          last = y;
          return;
        }
        const moved = y - last;
        if (Math.abs(moved) < threshold) return;
        setDown(moved > 0);
        last = y;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [threshold]);
  return down;
}

/**
 * The page's header, out of the way while reading down and back the moment the reader scrolls
 * up. It also comes back when a keyboard user tabs into it.
 */
export function AutoHideHeader({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const down = useScrollingDown();
  return (
    <header
      className={cn(
        'transition-transform duration-300 ease-out focus-within:translate-y-0 motion-reduce:transition-none',
        down ? '-translate-y-[120%]' : 'translate-y-0',
        className,
      )}
    >
      {children}
    </header>
  );
}
