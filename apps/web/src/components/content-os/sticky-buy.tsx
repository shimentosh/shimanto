'use client';

import { cn } from '@shimanto/ui';
import { type ReactNode, useEffect, useState } from 'react';

/**
 * The sales page's only floating element: one order bar at the bottom that slides in once the
 * hero's order button has scrolled out of view, and leaves again when it's back. No menu, no
 * section links: on an ad funnel the one thing to do is order.
 */
export function StickyBuy({
  watch,
  price,
  note,
  children,
}: {
  /** Id of the hero's order button; the bar shows while it's above the screen. */
  watch: string;
  price: ReactNode;
  note: string;
  /** The order button. */
  children: ReactNode;
}) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const target = document.getElementById(watch);
    if (!target) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry) setShown(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    io.observe(target);
    return () => io.disconnect();
  }, [watch]);

  return (
    <div
      aria-hidden={!shown}
      inert={!shown}
      className={cn(
        'fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pb-[max(10px,env(safe-area-inset-bottom))] transition duration-300 md:pb-5',
        shown ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-full opacity-0',
      )}
    >
      <div className="flex w-full max-w-xl items-center gap-3 rounded-[22px] bg-[#16130f]/90 p-2 pl-4 shadow-[0_24px_60px_-18px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.08)] ring-1 ring-white/10 backdrop-blur-xl">
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-lg leading-tight font-medium">{price}</p>
          <p className="text-ink-soft truncate text-xs leading-normal">{note}</p>
        </div>
        <div className="shrink-0">{children}</div>
      </div>
    </div>
  );
}
