'use client';

import { Icon, type IconName, cn } from '@shimanto/ui';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { PlayFilmButton } from '@/components/content-os/media';
import { pressDark } from '@/components/content-os/press';

const SEEN_KEY = 'clos-bn-exit-seen';
/** Nobody is leaving in the first seconds; wait before listening. */
const ARM_MS = 6000;

export type ExitPopupCopy = {
  label: string;
  title: string;
  rest: string;
  points: Array<{ icon: IconName; text: string }>;
  watch: string;
  demo: string;
  close: string;
  newTab: string;
  /** The picture's example portal: its address and two rows. */
  art: { url: string; rows: Array<{ text: string; chip: string }> };
};

/**
 * The Bangla ClientOS page's last look before a visitor leaves, short enough for a phone: a
 * picture of their own portal, one headline, three points as tiles, the price and the ways on
 * (order, the film, the live demo). A sheet from the bottom on phones, a card in the middle on
 * wider screens. Shown once per browser session: on desktop when the pointer leaves through the
 * top of the page; on phones after reading well down the page, then a long scroll back up.
 */
export function ExitPopup({
  copy,
  price,
  struck,
  saving,
  demoUrl,
  children,
}: {
  copy: ExitPopupCopy;
  price: string;
  /** The price elsewhere (or the list price while an offer runs), struck through. */
  struck: string;
  /** The saving or the running offer, in a green chip. */
  saving?: string;
  demoUrl: string;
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
      className="fixed inset-0 z-[80] grid place-items-end bg-black/70 p-2.5 backdrop-blur-sm motion-safe:animate-[fade-in_0.25s_ease-out_both] sm:place-items-center sm:p-6"
      onClick={() => setOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="clos-bn-exit-title"
        onClick={(event) => event.stopPropagation()}
        className="relative max-h-[calc(100dvh-20px)] w-full max-w-[440px] overflow-y-auto rounded-[26px] bg-[#0f1114] text-left shadow-[0_40px_140px_-30px_rgba(46,155,247,0.6)] ring-1 ring-white/15 motion-safe:animate-[pop-in_0.45s_cubic-bezier(0.22,1,0.36,1)_both]"
      >
        {/* The picture: their own portal, floating on Shimanto's green-to-blue */}
        <div
          aria-hidden="true"
          className="relative grid h-[148px] place-items-center overflow-hidden bg-[linear-gradient(135deg,#0f7a4a,#1d9a8a_40%,#2E9BF7_75%,#1559c4)] sm:h-[164px]"
        >
          <span className="absolute -top-16 -left-10 size-48 rounded-full bg-white/15 blur-2xl" />
          <span className="relative w-[74%] -rotate-2 overflow-hidden rounded-[14px] bg-[#0a0a0b] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/25 motion-safe:animate-[cos-float_7s_ease-in-out_infinite]">
            <span className="flex items-center gap-1.5 border-b border-white/10 bg-white/[0.04] px-2.5 py-1.5">
              <span className="size-1.5 rounded-full bg-[#ff5f57]" />
              <span className="size-1.5 rounded-full bg-[#febc2e]" />
              <span className="size-1.5 rounded-full bg-[#28c840]" />
              <span className="ml-1 flex min-w-0 items-center gap-1 font-mono text-[10px] text-zinc-300">
                <Icon name="lock" className="size-2.5 shrink-0 text-[#8ff7c1]" />
                <span className="truncate">{copy.art.url}</span>
              </span>
            </span>
            <span className="grid gap-1.5 p-2.5">
              {copy.art.rows.map((row) => (
                <span
                  key={row.text}
                  className="flex items-center justify-between gap-2 rounded-[8px] bg-white/[0.05] px-2 py-1.5 ring-1 ring-white/[0.07]"
                >
                  <span className="truncate text-[12px] leading-none text-zinc-200">
                    {row.text}
                  </span>
                  <span className="shrink-0 rounded-full bg-[#35f58a]/15 px-1.5 text-[10px] leading-[1.7] font-semibold text-[#8ff7c1]">
                    {row.chip}
                  </span>
                </span>
              ))}
            </span>
          </span>
        </div>
        <button
          ref={closeButton}
          type="button"
          onClick={() => setOpen(false)}
          aria-label={copy.close}
          className="absolute top-3 right-3 grid size-9 cursor-pointer place-items-center rounded-full bg-black/40 text-white ring-1 ring-white/25 backdrop-blur hover:bg-black/60"
        >
          <Icon name="x" className="size-4" />
        </button>

        <div className="p-5 sm:p-7">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-[#2E9BF7]/15 px-2.5 py-0.5 text-[13px] font-medium text-[#93c5fd]">
            <Icon name="bolt" className="size-3.5" />
            {copy.label}
          </p>
          <h2
            id="clos-bn-exit-title"
            className="mt-3 text-[26px] leading-[1.3] font-semibold text-white sm:text-[30px]"
          >
            {copy.title}{' '}
            <span className="bg-gradient-to-r from-[#35f58a] via-[#5ee3c0] to-[#2E9BF7] bg-clip-text text-transparent">
              {copy.rest}
            </span>
          </h2>
          <ul className="mt-4 grid grid-cols-3 gap-2">
            {copy.points.map((point) => (
              <li
                key={point.text}
                className="flex flex-col items-center gap-1.5 rounded-[14px] bg-white/[0.04] px-1.5 py-3 text-center ring-1 ring-white/[0.08]"
              >
                <span
                  aria-hidden="true"
                  className="grid size-8 place-items-center rounded-full bg-[#35f58a]/15 text-[#6ff0b0]"
                >
                  <Icon name={point.icon} className="size-4" />
                </span>
                <span className="text-[13px] leading-[1.35] font-medium text-zinc-200">
                  {point.text}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="text-[34px] leading-none font-semibold text-white">{price}</span>
            <s className="text-zinc-500">{struck}</s>
            {saving && (
              <span className="rounded-full bg-[#35f58a] px-2 py-0.5 text-[13px] font-semibold text-[#03140c]">
                {saving}
              </span>
            )}
          </p>
          <div className="mt-5 grid gap-2.5" onClick={() => setOpen(false)}>
            {children}
            <div className="grid grid-cols-2 gap-2.5">
              <PlayFilmButton
                className={cn(
                  pressDark,
                  'rounded-pill inline-flex cursor-pointer items-center justify-center gap-2 px-3 py-3 text-[15px] font-medium text-white',
                )}
              >
                <Icon name="play" className="size-4 shrink-0" />
                {copy.watch}
              </PlayFilmButton>
              <a
                href={demoUrl}
                target="_blank"
                rel="noopener"
                className={cn(
                  pressDark,
                  'rounded-pill inline-flex items-center justify-center gap-2 px-3 py-3 text-[15px] font-medium text-white',
                )}
              >
                <span aria-hidden="true" className="size-2 rounded-full bg-[#35f58a]" />
                {copy.demo}
                <span className="sr-only"> {copy.newTab}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
