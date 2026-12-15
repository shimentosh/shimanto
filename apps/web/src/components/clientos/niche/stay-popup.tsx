'use client';

/* eslint-disable @next/next/no-img-element -- a small brand SVG */

import { cn } from '@shimanto/ui';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Clock, Tag, useCountdown } from './launch-bar';

/** Once a visit: after the first showing it stays away until the tab is closed. */
const SEEN = 'clientos-niche-popup';
/** Shown on its own after this long on the page, for phones that have no "leaving" move. */
const AFTER_MS = 45_000;
/** Leaving the page this early isn't counted: they've barely read the headline. */
const ARM_MS = 6_000;

function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M5 4h3.5l1.8 4.4-2.3 1.4a11 11 0 0 0 6.2 6.2l1.4-2.3L20 15.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * A card that offers a free live demo before the reader leaves: once a visit, when the mouse
 * heads for the tab bar (desktop) or after a while on the page (any screen). Booking opens
 * WhatsApp; the phone number sits under it, and below that the price, with the offer and its
 * real clock when the store runs one, and the order button. It never opens over the order window.
 */
export function StayPopup({
  phone,
  book,
  orCall,
  copy,
  tag,
  price,
  struck,
  endsAt,
  endsIn,
  children,
}: {
  phone: { display: string; tel: string };
  /** The WhatsApp chat where the live demo is booked. */
  book: string;
  /** The words before the phone number, e.g. "or call". */
  orCall: string;
  copy: {
    eyebrow: string;
    title: string;
    rest: string;
    body: string;
    book: string;
    later: string;
    close: string;
  };
  tag?: string;
  price: string;
  struck?: string;
  endsAt?: string | null;
  endsIn: string;
  /** The order button. */
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const bookRef = useRef<HTMLAnchorElement>(null);
  const t = useCountdown(endsAt);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SEEN)) return;
    } catch {
      return;
    }
    const start = Date.now();
    const show = () => {
      // Not over another window (the order form); try again a little later instead.
      if (document.querySelector('[aria-modal="true"]')) return false;
      try {
        sessionStorage.setItem(SEEN, '1');
      } catch {
        // Private mode: it may show again on the next page, which is fine.
      }
      setOpen(true);
      cleanup();
      return true;
    };
    const onLeave = (event: MouseEvent) => {
      if (event.relatedTarget || event.clientY > 8 || Date.now() - start < ARM_MS) return;
      show();
    };
    let timer = window.setTimeout(function again() {
      if (!show()) timer = window.setTimeout(again, 10_000);
    }, AFTER_MS);
    const desktop = window.matchMedia('(pointer: fine)').matches;
    if (desktop) document.addEventListener('mouseout', onLeave);
    function cleanup() {
      window.clearTimeout(timer);
      document.removeEventListener('mouseout', onLeave);
    }
    return cleanup;
  }, []);

  useEffect(() => {
    if (!open) return;
    bookRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [open]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[90] grid place-items-end bg-black/70 backdrop-blur-sm motion-safe:animate-[fade-in_0.25s_ease-out_both] sm:place-items-center sm:p-5"
      onClick={(event) => event.target === event.currentTarget && setOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="stay-title"
        aria-describedby="stay-body"
        className="relative w-full overflow-hidden rounded-t-[28px] bg-[#111113] bg-[image:radial-gradient(90%_60%_at_50%_0%,rgba(116,211,156,0.16),transparent_70%)] px-6 pt-8 pb-[max(24px,env(safe-area-inset-bottom))] text-center shadow-[0_40px_120px_-30px_rgba(0,0,0,1)] ring-1 ring-white/10 motion-safe:animate-[stay-up_0.35s_cubic-bezier(0.2,0.8,0.2,1)_both] sm:max-w-[440px] sm:rounded-[28px] sm:p-8"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(166,230,193,0.6),transparent)]"
        />
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label={copy.close}
          className="absolute top-4 right-4 grid size-8 place-items-center rounded-full text-white/50 ring-1 ring-white/10 transition hover:bg-white/[0.06] hover:text-white"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
            <path
              d="M6 6l12 12M18 6 6 18"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {/* A phone ringing: the person on the other end is the point */}
        <span aria-hidden="true" className="relative mx-auto grid size-16 place-items-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-[#74d39c]/20 [animation-duration:2s] motion-reduce:hidden" />
          <span className="absolute inset-1.5 rounded-full bg-[#74d39c]/10 ring-1 ring-[#74d39c]/30" />
          <span className="relative grid size-11 place-items-center rounded-full bg-[#74d39c] text-[#0b0b0c] shadow-[0_0_30px_-4px_rgba(116,211,156,0.8)]">
            <PhoneIcon className="size-5 motion-safe:animate-[stay-ring_1.6s_ease-in-out_infinite]" />
          </span>
        </span>

        <p className="mt-5 text-[13px] font-semibold text-[#a6e6c1]">{copy.eyebrow}</p>
        <h2 id="stay-title" className="mt-2 font-semibold tracking-[-0.025em] text-balance">
          {/* The question small, the offer big: each on a line of its own */}
          <span className="block text-[19px] leading-tight font-medium text-white/70 sm:text-[21px]">
            {copy.title}
          </span>
          <span className="mt-1 block bg-[linear-gradient(180deg,#e6fbef_10%,#74d39c_95%)] bg-clip-text pb-1 text-[28px] leading-[1.1] text-transparent sm:text-[32px]">
            {copy.rest}
          </span>
        </h2>
        <p id="stay-body" className="mx-auto mt-2.5 max-w-[34ch] text-[15px] text-white/60">
          {copy.body}
        </p>

        <a
          ref={bookRef}
          href={book}
          target="_blank"
          rel="noopener"
          className="mt-6 flex h-[54px] items-center justify-center gap-2.5 rounded-full bg-[#74d39c] text-[17px] font-semibold text-[#0b0b0c] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_12px_30px_-10px_rgba(116,211,156,0.7)] transition hover:brightness-105 active:scale-[0.98]"
        >
          <img
            src="/clientos/brands/color/whatsapp.svg"
            alt=""
            width={18}
            height={18}
            className="size-[18px] brightness-0"
          />
          {copy.book}
        </a>
        <a
          href={`tel:${phone.tel}`}
          className="mt-3 inline-flex items-center gap-1.5 text-[14px] text-white/55 transition hover:text-white"
        >
          <PhoneIcon className="size-3.5" />
          {orCall}{' '}
          <span className="niche-latin font-semibold text-white tabular-nums">{phone.display}</span>
        </a>

        {/* The offer, when there is one, and the order button */}
        <div className="mt-4 rounded-[20px] bg-white/[0.03] p-3 ring-1 ring-white/[0.08]">
          {(tag || t) && (
            <div
              className={cn(
                'mb-3 flex flex-wrap items-center gap-2',
                t ? 'justify-between' : 'justify-center',
              )}
            >
              {tag && <Tag>{tag}</Tag>}
              {t && <Clock t={t} endsIn={endsIn} />}
            </div>
          )}
          <div className="flex items-center justify-between gap-3">
            <p className="pl-2 text-left leading-tight">
              <span className="niche-latin text-[18px] font-semibold text-white">{price}</span>
              {struck && (
                <s className="niche-latin ml-2 text-[14px] text-white/40 decoration-white/40">
                  {struck}
                </s>
              )}
            </p>
            {/* A link to a part of the page (the price) closes the card on its way there */}
            <div
              onClick={(event) => {
                if ((event.target as HTMLElement).closest('a[href^="#"]')) setOpen(false);
              }}
            >
              {children}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpen(false)}
          className="mt-4 text-[13px] text-white/45 underline-offset-4 transition hover:text-white/70 hover:underline"
        >
          {copy.later}
        </button>
      </div>
    </div>
  );
}
