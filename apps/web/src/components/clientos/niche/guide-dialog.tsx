'use client';

/* eslint-disable @next/next/no-img-element -- ClientOS screens on R2, pre-sized */
import { Icon, cn } from '@shimanto/ui';
import { type CSSProperties, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import type { Slide, SlideKey, Spot } from '@/content/clientos-bd-niches';

export type GuideCopy = {
  open: string;
  meeting: string;
  step: string;
  of: string;
  next: string;
  back: string;
  close: string;
  endTitle: string;
  endBody: string;
  restart: string;
};

/**
 * The screens full size, as a guided tour: one part of a screen lit at a time, the rest dimmed,
 * with a card that says what it is and what it does. Next moves the light to the next part, then
 * on to the next screen; at the end, a card to book a meeting. Arrow keys and swipes move it;
 * Esc closes it.
 */
export function GuideDialog({
  slides,
  guides,
  start,
  copy,
  bookHref,
  phone,
  face,
  onClose,
}: {
  slides: Slide[];
  guides: Record<SlideKey, Spot[]>;
  /** The screen, and the part of it, to open on. */
  start: { slide: number; spot: number };
  copy: GuideCopy;
  bookHref: string;
  phone: { display: string; tel: string };
  /** Shimanto's photo, for the closing card. */
  face: ReactNode;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<number | null>(null);
  // Every part of every screen, in reading order.
  const steps = useMemo(
    () => slides.flatMap((slide, s) => guides[slide.key].map((spot, i) => ({ s, i, spot, slide }))),
    [slides, guides],
  );
  const [pos, setPos] = useState(() =>
    Math.max(
      0,
      steps.findIndex((step) => step.s === start.slide && step.i === start.spot),
    ),
  );
  const end = pos >= steps.length;
  const step = steps[Math.min(pos, steps.length - 1)]!;
  const count = guides[step.slide.key].length;

  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = overflow;
    };
  }, []);

  const go = (delta: number) => setPos((p) => Math.min(steps.length, Math.max(0, p + delta)));

  // On a wide screen the card sits beside the lit part: under it, over it, or, when the part
  // fills most of the screen, inside its lower edge.
  const { x, y, w, h } = step.spot;
  const room = { below: 100 - (y + h), above: y };
  const place = room.below >= 30 ? 'below' : room.above >= 30 ? 'above' : 'inside';
  const cardPos = {
    '--left': `clamp(0px, calc(${x + w / 2}% - 11rem), calc(100% - 22rem))`,
    '--top': place === 'below' ? `calc(${y + h}% + 14px)` : 'auto',
    '--bottom':
      place === 'above'
        ? `calc(${100 - y}% + 14px)`
        : place === 'inside'
          ? `calc(${100 - (y + h)}% + 14px)`
          : 'auto',
  } as CSSProperties;

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-label={step.slide.name}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') go(1);
        if (event.key === 'ArrowLeft') go(-1);
      }}
      onTouchStart={(event) => {
        touch.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        const x0 = touch.current;
        const x1 = event.changedTouches[0]?.clientX;
        touch.current = null;
        if (x0 !== null && x1 !== undefined && Math.abs(x1 - x0) > 50) go(x1 < x0 ? 1 : -1);
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-[#07070a] p-0 text-white backdrop:bg-black/80"
    >
      <div className="flex h-full flex-col">
        {/* The bar: which screen, the screens as dots, and close */}
        <div className="relative z-20 flex items-center gap-3 px-4 py-3 md:px-8 md:py-4">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#74d39c] text-[#0b0b0d]">
            <Icon name={step.slide.icon} className="size-[18px]" />
          </span>
          <p
            key={step.slide.key}
            className="cos-fade min-w-0 flex-1 truncate text-[15px] font-semibold md:text-[17px]"
          >
            {step.slide.name}
          </p>
          <span className="hidden items-center gap-1.5 md:flex" aria-hidden="true">
            {slides.map((slide, s) => (
              <span
                key={slide.key}
                className={cn(
                  'h-1.5 rounded-full transition-all duration-300',
                  s === step.s && !end ? 'w-6 bg-[#74d39c]' : 'w-1.5 bg-white/20',
                )}
              />
            ))}
          </span>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label={copy.close}
            className="grid size-10 shrink-0 place-items-center rounded-full bg-white/[0.06] text-white/80 ring-1 ring-white/10 transition hover:bg-white/[0.12] hover:text-white"
          >
            <Icon name="x" className="size-5" />
          </button>
        </div>

        {/* The screen, as large as the window allows */}
        <div className="relative flex min-h-0 flex-1 flex-col items-center justify-start px-3 pt-4 pb-3 md:justify-center md:px-8 md:pt-0 md:pb-8">
          <div className="relative w-full max-w-[1400px] md:w-[min(100%,calc((100dvh-150px)*1.6))]">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[12px] ring-1 ring-white/10 md:rounded-[16px]">
              {slides.map((slide, s) => (
                <img
                  key={slide.key}
                  src={slide.desktop.src}
                  width={slide.desktop.width}
                  height={slide.desktop.height}
                  alt={s === step.s ? `${slide.name}: ${slide.fix}` : ''}
                  aria-hidden={s !== step.s}
                  loading={Math.abs(s - step.s) <= 1 ? 'eager' : 'lazy'}
                  decoding="async"
                  className={cn(
                    'absolute inset-0 size-full object-cover transition-opacity duration-500 motion-reduce:transition-none',
                    s === step.s ? 'opacity-100' : 'opacity-0',
                  )}
                />
              ))}
              {/* The light: a box over the part, everything around it dimmed */}
              {!end && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute rounded-[10px] shadow-[0_0_0_200vmax_rgba(4,5,6,0.68)] ring-2 ring-[#74d39c] transition-all duration-500 ease-out motion-reduce:transition-none"
                  style={{
                    left: `${step.spot.x}%`,
                    top: `${step.spot.y}%`,
                    width: `${step.spot.w}%`,
                    height: `${step.spot.h}%`,
                  }}
                >
                  <span className="niche-latin absolute -top-3 -left-3 grid size-7 place-items-center rounded-full bg-[#74d39c] text-[13px] font-bold text-[#0b0b0d] shadow-[0_0_20px_rgba(116,211,156,0.8)]">
                    {step.i + 1}
                  </span>
                </span>
              )}
              {end && <span aria-hidden="true" className="absolute inset-0 bg-black/70" />}
            </div>

            {/* The card: beside the light on a wide screen, under the screen on a phone */}
            {!end && (
              <div
                key={pos}
                role="status"
                className="cos-fade relative z-10 mt-3 w-full rounded-[18px] bg-[#111113]/95 p-4 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.95)] ring-1 ring-white/12 backdrop-blur md:absolute md:top-[var(--top)] md:bottom-[var(--bottom)] md:left-[var(--left)] md:mt-0 md:w-[22rem] md:p-5"
                style={cardPos}
              >
                <p className="niche-latin text-[12px] font-semibold tracking-[0.1em] text-[#74d39c] uppercase">
                  {copy.step} {step.i + 1} {copy.of} {count}
                </p>
                <p className="mt-1 text-[18px] font-semibold">{step.spot.title}</p>
                <p className="mt-1 text-[14px] text-white/65">{step.spot.body}</p>
                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => go(-1)}
                    disabled={pos === 0}
                    className="h-9 rounded-full px-3.5 text-[14px] text-white/70 ring-1 ring-white/12 transition hover:bg-white/[0.06] disabled:opacity-30"
                  >
                    {copy.back}
                  </button>
                  <button
                    type="button"
                    onClick={() => go(1)}
                    autoFocus
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#74d39c] px-4 text-[14px] font-semibold text-[#0b0b0c] transition hover:brightness-105"
                  >
                    {copy.next}
                    <Icon name="arrowRight" className="size-4" />
                  </button>
                  <a
                    href={bookHref}
                    target="_blank"
                    rel="noopener"
                    className="ml-auto text-[13px] text-white/55 underline-offset-4 transition hover:text-white hover:underline"
                  >
                    {copy.meeting}
                  </a>
                </div>
              </div>
            )}

            {/* The end: Shimanto, and the meeting */}
            {end && (
              <div className="cos-fade absolute inset-0 z-10 grid place-items-center p-4">
                <div className="w-full max-w-[420px] rounded-[24px] bg-[#111113] p-6 text-center shadow-[0_40px_120px_-30px_rgba(0,0,0,1)] ring-1 ring-white/12">
                  <span className="mx-auto block w-fit">{face}</span>
                  <p className="mt-4 text-[22px] font-semibold">{copy.endTitle}</p>
                  <p className="mx-auto mt-2 max-w-[32ch] text-[15px] text-white/65">
                    {copy.endBody}
                  </p>
                  <a
                    href={bookHref}
                    target="_blank"
                    rel="noopener"
                    className="mt-5 flex h-12 items-center justify-center gap-2 rounded-full bg-[#74d39c] text-[16px] font-semibold text-[#0b0b0c] transition hover:brightness-105"
                  >
                    <img
                      src="/clientos/brands/color/whatsapp.svg"
                      alt=""
                      width={18}
                      height={18}
                      className="size-[18px] brightness-0"
                    />
                    {copy.meeting}
                  </a>
                  <a
                    href={`tel:${phone.tel}`}
                    className="niche-latin mt-3 block text-[14px] text-white/55 transition hover:text-white"
                  >
                    {phone.display}
                  </a>
                  <button
                    type="button"
                    onClick={() => setPos(0)}
                    className="mt-3 text-[13px] text-white/40 underline-offset-4 transition hover:text-white/70 hover:underline"
                  >
                    {copy.restart}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
