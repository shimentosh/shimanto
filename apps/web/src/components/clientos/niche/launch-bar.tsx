'use client';

import { cn } from '@shimanto/ui';
import { type ReactNode, useEffect, useState } from 'react';
import { useScrollingDown } from './scroll-chrome';

/** Time left until `end`, split for the clock; null once it has passed. */
function left(end: number, now: number) {
  const ms = end - now;
  if (ms <= 0) return null;
  const s = Math.floor(ms / 1000);
  return {
    d: Math.floor(s / 86400),
    h: Math.floor(s / 3600) % 24,
    m: Math.floor(s / 60) % 60,
    s: s % 60,
  };
}

const pad = (n: number) => String(n).padStart(2, '0');

/** One unit of the clock: two digits on a dark tile, its letter beside it. */
function Unit({ value, unit }: { value: string; unit: string }) {
  return (
    <span className="flex items-baseline gap-0.5">
      <span className="niche-latin grid h-7 min-w-7 place-items-center rounded-[7px] bg-white/[0.07] px-1 text-[14px] font-semibold text-white tabular-nums ring-1 ring-white/10 md:h-8 md:min-w-8 md:text-[15px]">
        {value}
      </span>
      <span className="niche-latin text-[11px] font-medium text-white/45">{unit}</span>
    </span>
  );
}

/**
 * Time left until the offer's real end, ticking each second; null with no end or once it has
 * passed. Worked out only in the browser, so the server's HTML never shows a stale clock.
 */
export function useCountdown(endsAt?: string | null) {
  const [now, setNow] = useState<number | null>(null);
  const end = endsAt ? Date.parse(endsAt) : NaN;
  const timed = Number.isFinite(end);
  useEffect(() => {
    if (!timed) return;
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [timed]);
  return timed && now !== null ? left(end, now) : null;
}

/**
 * The niche pages' floating order bar, as a launch offer: the offer's tag, today's price with the
 * regular one struck through, and a live clock to the offer's real end, all from the store, so
 * the bar says only what checkout will charge. It slides in once the hero's buttons scroll away,
 * while the reader scrolls down; scrolling up swaps it for the header.
 * With no end date there's no clock; once the end passes the clock leaves by itself.
 */
export function LaunchBar({
  watch,
  tag,
  price,
  struck,
  note,
  endsAt,
  endsIn,
  lead,
  children,
}: {
  /** Id of the hero's order button; the bar shows while it's above the screen. */
  watch: string;
  /** The offer's tag, e.g. "Launch offer"; none when no offer runs. */
  tag?: string;
  price: string;
  /** The regular price, struck through. */
  struck?: string;
  note: string;
  /** The offer's end, an ISO time from the store. */
  endsAt?: string | null;
  /** The word before the clock, e.g. "Ends in". */
  endsIn: string;
  lead?: ReactNode;
  /** The order button. */
  children: ReactNode;
}) {
  const [past, setPast] = useState(false);
  // One floating bar at a time: this one while reading down, the header when scrolling back up.
  const down = useScrollingDown();
  const shown = past && down;

  useEffect(() => {
    const target = document.getElementById(watch);
    if (!target) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry) setPast(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    io.observe(target);
    return () => io.disconnect();
  }, [watch]);

  const t = useCountdown(endsAt);

  return (
    <div
      aria-hidden={!shown}
      inert={!shown}
      className={cn(
        'fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pb-[max(10px,env(safe-area-inset-bottom))] transition duration-300 md:pb-5',
        shown ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-full opacity-0',
      )}
    >
      <div className="w-full max-w-[760px] rounded-[22px] bg-[#111113]/90 p-2 shadow-[0_24px_60px_-18px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.08)] ring-1 ring-white/10 backdrop-blur-xl md:rounded-full">
        {/* On a phone the offer and its clock sit on a row of their own */}
        {(tag || t) && (
          <div className="flex items-center justify-between gap-2 px-2 pt-1 pb-2 md:hidden">
            {tag && <Tag>{tag}</Tag>}
            {t && <Clock t={t} endsIn={endsIn} />}
          </div>
        )}
        <div className="flex items-center gap-3">
          {lead && <span className="hidden shrink-0 md:block">{lead}</span>}
          <div className="min-w-0 flex-1 pl-2 leading-tight md:pl-0">
            <p className="flex items-center gap-2">
              {tag && (
                <span className="hidden md:inline-flex">
                  <Tag>{tag}</Tag>
                </span>
              )}
              <span className="niche-latin text-[18px] font-semibold text-white">{price}</span>
              {struck && (
                <s className="niche-latin text-[14px] text-white/40 decoration-white/40">
                  {struck}
                </s>
              )}
            </p>
            <p className="truncate text-[12px] text-[#8b8b94]">{note}</p>
          </div>
          {t && (
            <span className="hidden shrink-0 md:block">
              <Clock t={t} endsIn={endsIn} />
            </span>
          )}
          <div className="shrink-0">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="niche-latin inline-flex items-center gap-1.5 rounded-full bg-[#74d39c]/[0.12] px-2.5 py-1 text-[11px] font-semibold tracking-[0.06em] text-[#a6e6c1] uppercase ring-1 ring-[#74d39c]/25">
      <span className="size-1.5 rounded-full bg-[#74d39c]" />
      {children}
    </span>
  );
}

export function Clock({ t, endsIn }: { t: NonNullable<ReturnType<typeof left>>; endsIn: string }) {
  return (
    <span className="flex items-center gap-1.5" role="timer">
      <span className="niche-latin mr-0.5 text-[11px] font-medium text-white/50">{endsIn}</span>
      {t.d > 0 && <Unit value={pad(t.d)} unit="d" />}
      <Unit value={pad(t.h)} unit="h" />
      <Unit value={pad(t.m)} unit="m" />
      <Unit value={pad(t.s)} unit="s" />
    </span>
  );
}

/**
 * The offer's live clock on its own, for the pricing card: shown only while the store's real end
 * date is ahead, so it never counts down to a price that will not change.
 */
export function OfferClock({
  endsAt,
  endsIn,
  className,
}: {
  endsAt?: string | null;
  endsIn: string;
  className?: string;
}) {
  const t = useCountdown(endsAt);
  if (!t) return null;
  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 rounded-[14px] bg-[#fd4105]/[0.08] px-3 py-2 ring-1 ring-[#fd4105]/25',
        className,
      )}
    >
      <Clock t={t} endsIn={endsIn} />
    </div>
  );
}
