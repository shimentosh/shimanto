'use client';

import { Icon, cn, usePrefersReducedMotion } from '@shimanto/ui';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { FeaturesCopy } from '@/content/content-os/features';
import { pressDark } from './press';

type Studio = FeaturesCopy['studio'];

const pad = (n: number) => String(n).padStart(2, '0');

/** Share of the track one slide takes, and the gap, in percent: one screen at a time. */
const SLIDE = { phone: 100, wide: 100 };
const GAP = { phone: 4, wide: 4 };
/** A drag this far (px) moves to the next screen. */
const SWIPE = 60;

/**
 * The Studio as a calm slideshow: a segmented control of screens on one line, one real screen at
 * a time, and prev / next with the count underneath (or ← / →, or a swipe that follows your hand).
 * Small numbered markers on the screen light up the matching point below, and back.
 */
export function StudioTour({ studio }: { studio: Studio }) {
  const screens = studio.screens;
  const total = screens.length;
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [point, setPoint] = useState<number | null>(null);
  const [wide, setWide] = useState(true);
  const [drag, setDrag] = useState(0);
  const dragging = useRef<{ x: number; moved: boolean } | null>(null);
  // Set for a moment after a drag, so letting go isn't taken as a click.
  const justDragged = useRef(false);
  const screen = screens[index]!;

  useEffect(() => {
    const query = window.matchMedia('(min-width: 768px)');
    const update = () => setWide(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const go = (to: number) => {
    const next = Math.max(0, Math.min(total - 1, to));
    if (next === index) return;
    setDir(next > index ? 1 : -1);
    setIndex(next);
    setPoint(null);
  };

  const end = () => {
    const d = dragging.current;
    dragging.current = null;
    if (d?.moved) {
      if (drag < -SWIPE) go(index + 1);
      else if (drag > SWIPE) go(index - 1);
      justDragged.current = true;
      window.setTimeout(() => {
        justDragged.current = false;
      }, 0);
    }
    setDrag(0);
  };

  const slide = wide ? SLIDE.wide : SLIDE.phone;
  const gap = wide ? GAP.wide : GAP.phone;
  const offset = (100 - slide) / 2 - index * (slide + gap);

  const hover = (i: number) => ({
    onMouseEnter: () => setPoint(i),
    onMouseLeave: () => setPoint(null),
    onFocus: () => setPoint(i),
    onBlur: () => setPoint(null),
  });

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={studio.title}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(index + 1);
        if (e.key === 'ArrowLeft') go(index - 1);
      }}
    >
      {/* Screens */}
      <div
        role="tablist"
        aria-label={studio.title}
        className="cos-rail -mx-5 flex overflow-x-auto px-5 md:mx-0 md:px-0"
      >
        <div className="flex shrink-0 gap-0.5 rounded-[14px] bg-white/[0.04] p-1 ring-1 ring-white/10">
          {screens.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-controls="studio-slide"
              onClick={() => go(i)}
              className={cn(
                'flex h-8 shrink-0 items-center gap-1.5 rounded-[10px] px-3 text-[13px] font-medium whitespace-nowrap transition-colors duration-200',
                i === index
                  ? 'bg-[#F3EFE4] text-[#0E0F0C] shadow-[0_1px_2px_rgba(0,0,0,0.4)]'
                  : 'text-ink-soft hover:bg-white/[0.06] hover:text-[#F3EFE4]',
              )}
            >
              <Icon name={s.icon} className="size-3.5" />
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* The track */}
      <div className="relative mt-5 md:mt-6">
        <div
          className="-mx-5 overflow-hidden select-none md:mx-0"
          style={{ touchAction: 'pan-y' }}
          onPointerDown={(e) => {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            dragging.current = { x: e.clientX, moved: false };
          }}
          onPointerMove={(e) => {
            const d = dragging.current;
            if (!d) return;
            const dx = e.clientX - d.x;
            if (Math.abs(dx) > 6) d.moved = true;
            if (d.moved) setDrag(dx);
          }}
          onPointerUp={() => end()}
          onPointerLeave={() => end()}
          onPointerCancel={() => {
            dragging.current = null;
            setDrag(0);
          }}
          onClickCapture={(e) => {
            if (justDragged.current) e.stopPropagation();
          }}
        >
          <div
            id="studio-slide"
            role="tabpanel"
            aria-label={screen.label}
            className={cn(
              'flex',
              drag === 0 &&
                !reduced &&
                'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]',
            )}
            style={{
              gap: `${gap}%`,
              transform: `translateX(calc(${offset}% + ${drag}px))`,
            }}
          >
            {screens.map((s, i) => {
              const active = i === index;
              const near = Math.abs(i - index) <= 1;
              return (
                <figure
                  key={s.id}
                  aria-hidden={!active}
                  className={cn(
                    'relative shrink-0 overflow-hidden rounded-[16px] bg-[#121310] ring-1 ring-white/10 md:rounded-[24px]',
                    !reduced &&
                      'transition-[transform,opacity,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    active
                      ? 'shadow-[0_60px_140px_-50px_rgba(0,0,0,0.95)]'
                      : 'scale-[0.9] opacity-40 brightness-75',
                  )}
                  style={{ width: `${slide}%` }}
                >
                  <div className="flex items-center gap-3 border-b border-white/10 px-3.5 py-2.5 md:px-5 md:py-3">
                    <span aria-hidden="true" className="flex gap-1.5">
                      <span className="size-2.5 rounded-full bg-[#ff5f57] md:size-3" />
                      <span className="size-2.5 rounded-full bg-[#febc2e] md:size-3" />
                      <span className="size-2.5 rounded-full bg-[#28c840] md:size-3" />
                    </span>
                    <span className="text-ink-soft min-w-0 flex-1 truncate rounded-[8px] bg-white/[0.05] px-3 py-1 text-center font-mono text-[11px] md:text-xs">
                      localhost:3000{s.path}
                    </span>
                    <span
                      className="text-ink-soft hidden font-mono text-xs md:block"
                      aria-hidden="true"
                    >
                      {pad(i + 1)} / {pad(total)}
                    </span>
                  </div>
                  <div className="relative">
                    <Image
                      src={s.image}
                      alt={active ? `Content OS Studio: ${s.label}` : ''}
                      width={2000}
                      height={1250}
                      priority={i === 0}
                      loading={near ? 'eager' : 'lazy'}
                      draggable={false}
                      sizes="(min-width: 1280px) 960px, 90vw"
                      className={cn('block h-auto w-full select-none', active && 'cursor-zoom-in')}
                    />
                    {active &&
                      s.points.map((p, j) => (
                        <button
                          key={p.title}
                          type="button"
                          {...hover(j)}
                          aria-label={`${j + 1}. ${p.title}`}
                          aria-describedby={`studio-point-${j}`}
                          className={cn(
                            'cos-fade absolute grid size-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full font-mono text-[10px] font-semibold text-[#06121f] transition duration-200 md:size-6 md:text-[11px]',
                            'bg-signal shadow-[0_0_0_3px_rgba(14,15,12,0.55),0_4px_12px_-4px_rgba(0,0,0,0.8)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
                            point === j ? 'scale-125 bg-[#9EC2FF]' : point !== null && 'opacity-40',
                          )}
                          style={{
                            left: `${p.x}%`,
                            top: `${p.y}%`,
                            animationDelay: `${300 + j * 80}ms`,
                          }}
                        >
                          {j + 1}
                        </button>
                      ))}
                  </div>
                  {/* A peeking screen is one big button: click it to bring it to the middle. */}
                  {!active && (
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => go(i)}
                      aria-label={s.label}
                      className="absolute inset-0 cursor-pointer"
                    />
                  )}
                </figure>
              );
            })}
          </div>
        </div>
      </div>

      {/* Prev, where you are, next */}
      <div className="mt-5 flex items-center gap-4">
        <button
          type="button"
          onClick={() => go(index - 1)}
          disabled={index === 0}
          aria-label="Previous screen"
          className={cn(
            pressDark,
            'grid size-10 shrink-0 place-items-center rounded-full disabled:pointer-events-none disabled:opacity-30',
          )}
        >
          <Icon name="arrowLeft" className="size-4" />
        </button>
        <div aria-hidden="true" className="flex flex-1 gap-1">
          {screens.map((s, i) => (
            <button
              key={s.id}
              type="button"
              tabIndex={-1}
              onClick={() => go(i)}
              className="group flex-1 py-2"
            >
              <span
                className={cn(
                  'block h-1 rounded-full transition-colors duration-300',
                  i === index ? 'bg-signal' : 'bg-white/15 group-hover:bg-white/35',
                )}
              />
            </button>
          ))}
        </div>
        <span className="text-ink-soft shrink-0 font-mono text-xs" aria-hidden="true">
          {pad(index + 1)} / {pad(total)}
        </span>
        <button
          type="button"
          onClick={() => go(index + 1)}
          disabled={index === total - 1}
          aria-label="Next screen"
          className={cn(
            pressDark,
            'grid size-10 shrink-0 place-items-center rounded-full disabled:pointer-events-none disabled:opacity-30',
          )}
        >
          <Icon name="arrowRight" className="size-4" />
        </button>
      </div>

      {/* What this screen does for you */}
      <div
        key={screen.id}
        className={cn(
          'mt-6 grid gap-6 md:mt-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-12',
          !reduced && (dir > 0 ? 'cos-in-right' : 'cos-in-left'),
        )}
      >
        <div>
          <p className="text-ink-soft flex items-center gap-3 font-mono text-xs tracking-[0.16em] uppercase">
            <span className="bg-signal/15 text-signal grid size-8 place-items-center rounded-[10px]">
              <Icon name={screen.icon} className="size-4" />
            </span>
            {pad(index + 1)} / {pad(total)} · {screen.label}
          </p>
          <h3 className="mt-4 text-[clamp(24px,2.6vw,36px)] leading-[1.08] font-medium tracking-[-0.035em] text-balance">
            {screen.title}
          </h3>
          <p className="text-ink-soft mt-3 text-lg leading-snug">{screen.body}</p>
        </div>
        <ol className="grid content-start gap-1 sm:grid-cols-2">
          {screen.points.map((p, i) => (
            <li
              key={p.title}
              id={`studio-point-${i}`}
              {...hover(i)}
              className={cn(
                'flex gap-3.5 rounded-[14px] p-3 transition-colors',
                point === i ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'mt-0.5 grid size-6 shrink-0 place-items-center rounded-full font-mono text-[11px] font-semibold transition-colors',
                  point === i ? 'bg-signal text-[#06121f]' : 'text-signal bg-signal/15',
                )}
              >
                {i + 1}
              </span>
              <span>
                <span className="block font-medium">{p.title}</span>
                <span className="text-ink-soft mt-0.5 block text-[15px] leading-snug">
                  {p.body}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
