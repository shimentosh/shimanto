'use client';

import { Icon } from '@shimanto/ui';
import { Suspense, lazy, useEffect, useRef, useState } from 'react';

// The checkout (forms, payment options, the SDK) loads only when someone presses Order.
const Checkout = lazy(() =>
  import('@/components/store/checkout').then((m) => ({ default: m.Checkout })),
);

/**
 * Order without leaving the page. Every order button on the Content OS pages is a plain link to
 * `/checkout?items=<slug>`; this catches a normal click on any of them and opens the same checkout
 * in a dialog over the page instead (ads land here: a second page is where buyers drop off). The
 * links still work as links: a new tab, no JavaScript, or a cancelled payment all use the page.
 */
export function OrderModal({ title, closeLabel }: { title: string; closeLabel: string }) {
  const [slugs, setSlugs] = useState<string[] | null>(null);
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.('a[href^="/checkout?"]');
      if (!link || link.getAttribute('target') === '_blank') return;
      const items = new URL(link.getAttribute('href')!, window.location.origin).searchParams.get(
        'items',
      );
      const wanted = (items ?? '').split(',').filter((s) => /^[a-z0-9-]{1,120}$/.test(s));
      if (!wanted.length) return;
      event.preventDefault();
      setSlugs(wanted);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  useEffect(() => {
    if (!slugs) return;
    close.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSlugs(null);
    };
    window.addEventListener('keydown', onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [slugs]);

  if (!slugs) return null;
  return (
    <div
      className="fixed inset-0 z-[95] grid bg-black/80 backdrop-blur-sm motion-safe:animate-[fade-in_0.2s_ease-out_both] sm:place-items-center sm:p-5"
      onClick={() => setSlugs(null)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cos-order-title"
        onClick={(event) => event.stopPropagation()}
        className="bg-canvas text-ink flex max-h-dvh w-full flex-col overflow-hidden shadow-[0_40px_140px_-30px_rgba(46,155,247,0.6)] ring-1 ring-white/15 motion-safe:animate-[pop-in_0.3s_cubic-bezier(0.22,1,0.36,1)_both] sm:max-h-[94dvh] sm:max-w-[1040px] sm:rounded-[28px]"
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4 md:px-7">
          <Icon name="lock" className="text-build size-4 shrink-0" />
          <h2 id="cos-order-title" className="min-w-0 flex-1 truncate text-[17px] font-medium">
            {title}
          </h2>
          <button
            ref={close}
            type="button"
            onClick={() => setSlugs(null)}
            aria-label={closeLabel}
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full ring-1 ring-white/20 hover:bg-white/10"
          >
            <Icon name="x" className="size-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 md:px-7 md:py-7">
          <Suspense
            fallback={
              <div className="grid h-60 place-items-center">
                <span className="border-signal size-8 animate-spin rounded-full border-2 border-t-transparent" />
              </div>
            }
          >
            <Checkout slugs={slugs} embedded />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
