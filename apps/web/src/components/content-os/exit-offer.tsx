'use client';

import { Icon, cn } from '@shimanto/ui';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import type { ContentOsCopy } from '@/content/content-os';
import { PlayFilmButton } from './media';
import { pressDark } from './press';

const SEEN_KEY = 'cos-exit-seen';
/** Nobody is leaving in the first seconds; wait before listening. */
const ARM_MS = 6000;

/**
 * One last look before a visitor leaves: the price, what they get, the order button and a way back
 * to the demo. Shown once per browser session. Desktop: the pointer leaves through the top of the
 * page. Phones: after reading well down the page, a long scroll back toward the top.
 */
export function ExitOffer({
  copy,
  price,
  fullPrice,
  deal,
  children,
}: {
  copy: ContentOsCopy['exit'];
  price: string;
  fullPrice?: string;
  /** The running offer in words ("First 100 buyers pay $39"), when there is one. */
  deal?: string;
  /** The order button. */
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === '1';
    } catch {
      // Storage blocked: once per page load is enough.
    }
    if (seen) return;
    let armed = false;
    let deepest = 0;
    const show = () => {
      if (!armed) return;
      armed = false;
      try {
        sessionStorage.setItem(SEEN_KEY, '1');
      } catch {
        // Fine.
      }
      setOpen(true);
    };
    const onLeave = (event: MouseEvent) => {
      if (event.relatedTarget === null && event.clientY <= 0) show();
    };
    const onScroll = () => {
      if (!window.matchMedia('(pointer: coarse)').matches) return;
      const y = window.scrollY;
      const page = document.documentElement.scrollHeight - window.innerHeight;
      deepest = Math.max(deepest, y);
      // Read at least a third of the page, then came back up by more than two screens.
      if (deepest > page * 0.33 && deepest - y > window.innerHeight * 2) show();
    };
    const timer = window.setTimeout(() => {
      armed = true;
    }, ARM_MS);
    document.addEventListener('mouseout', onLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('mouseout', onLeave);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    closeButton.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[80] grid place-items-end bg-black/70 p-3 backdrop-blur-sm motion-safe:animate-[fade-in_0.25s_ease-out_both] sm:place-items-center sm:p-6"
      onClick={() => setOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cos-exit-title"
        onClick={(event) => event.stopPropagation()}
        className="relative w-full max-w-[520px] overflow-hidden rounded-[28px] bg-[#15171a] p-7 text-left shadow-[0_40px_140px_-30px_rgba(46,155,247,0.6)] ring-1 ring-white/15 motion-safe:animate-[pop-in_0.45s_cubic-bezier(0.22,1,0.36,1)_both] sm:p-9"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/2 size-[420px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(46,155,247,0.30),transparent_65%)]"
        />
        <button
          ref={closeButton}
          type="button"
          onClick={() => setOpen(false)}
          aria-label={copy.close}
          className="absolute top-4 right-4 grid size-9 cursor-pointer place-items-center rounded-full text-[#B9B4A7] ring-1 ring-white/15 hover:text-[#F3EFE4]"
        >
          <Icon name="x" className="size-4" />
        </button>
        <div className="relative">
          <p className="text-signal text-sm font-medium">{copy.label}</p>
          <h2
            id="cos-exit-title"
            className="cos-display mt-3 text-[34px] leading-[1] font-medium tracking-[-0.04em] text-[#F3EFE4] sm:text-[40px]"
          >
            <span className="block">{copy.title}</span>
            <span className="from-signal via-idea to-build block bg-gradient-to-r bg-clip-text pb-[0.08em] text-transparent">
              {copy.rest}
            </span>
          </h2>
          <p className="mt-4 text-[16px] leading-relaxed text-[#B9B4A7]">{copy.body}</p>
          <p className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[#F3EFE4]">
            <span className="text-[34px] leading-none font-medium tracking-[-0.03em]">{price}</span>
            {fullPrice && <s className="text-[#B9B4A7]">{fullPrice}</s>}
          </p>
          {deal && (
            <p className="bg-spark/10 ring-spark/30 mt-3 inline-block rounded-[12px] px-3 py-1.5 text-sm font-medium text-[#F3EFE4] ring-1">
              {deal}
            </p>
          )}
          <div className="mt-6 grid gap-3" onClick={() => setOpen(false)}>
            {children}
            <PlayFilmButton
              className={cn(
                pressDark,
                'rounded-pill inline-flex cursor-pointer items-center justify-center gap-2 px-6 py-3.5 text-[16px] font-medium',
              )}
            >
              <Icon name="play" className="size-4 shrink-0" />
              {copy.watch}
            </PlayFilmButton>
          </div>
        </div>
      </div>
    </div>
  );
}
