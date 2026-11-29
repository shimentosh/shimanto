'use client';

import { cn, useInView, usePrefersReducedMotion } from '@shimanto/ui';
import { useEffect, useRef, useState } from 'react';
import { SocialIcon } from '@/components/page/social-icon';
import type { ContentOsCopy } from '@/content/content-os';

type Mock = ContentOsCopy['shift']['mock'];

// An example channel's 30 days: quiet while posting now and then, then climbing once a
// video goes out every day. Daily views, in thousands.
const DAYS = [
  3, 2.4, 4.1, 2.8, 3.3, 2.2, 3.9, 2.6, 3.1, 4.4, 6, 8.5, 11, 10, 15, 19, 17, 24, 30, 28, 37, 45,
  43, 55, 64, 61, 74, 83, 80, 96,
];
const START = 10; // the day Content OS starts
const POSTED = new Set([1, 5, 8, ...Array.from({ length: 30 - START }, (_, i) => START + i)]);
const VIEWS = 1_240_000;
const SUBS = 48_600;

const W = 300;
const H = 120;
const x = (i: number) => (i / (DAYS.length - 1)) * W;
const y = (v: number) => H - 8 - (v / 100) * (H - 20);
const line = DAYS.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
const area = `${line}L${W} ${H}L0 ${H}Z`;

const compact = (n: number) =>
  n >= 1_000_000
    ? `${(n / 1_000_000).toFixed(1)}M`
    : n >= 1000
      ? `${(n / 1000).toFixed(1)}K`
      : String(Math.round(n));

/** Counts from 0 to `to` once `run` turns true (instantly with reduced motion). */
function useCountUp(to: number, run: boolean, reduced: boolean) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!run || reduced) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1400);
      setValue(to * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to, run, reduced]);
  // Reduced motion: the final number straight away, no counting.
  return reduced ? to : value;
}

function Toast({
  platform,
  text,
  className,
  delay,
}: {
  platform: string;
  text: string;
  className: string;
  delay: string;
}) {
  return (
    <div
      className={cn(
        'absolute z-10 hidden items-center gap-2.5 rounded-2xl bg-[#1a1c21]/95 py-2.5 pr-4 pl-2.5 text-sm font-medium shadow-[0_18px_40px_-18px_rgba(0,0,0,0.9)] ring-1 ring-white/10 backdrop-blur sm:flex',
        'motion-safe:animate-[art-float_6s_ease-in-out_infinite]',
        className,
      )}
      style={{ animationDelay: delay }}
    >
      <SocialIcon platform={platform} className="size-7" />
      {text}
    </div>
  );
}

/**
 * "The shift", shown instead of told: an example channel's dashboard where views sit flat, then
 * climb from the day Content OS starts, with the posting calendar filling up and wins popping in.
 */
export function GrowthMock({ mock }: { mock: Mock }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reduced = usePrefersReducedMotion();
  const views = useCountUp(VIEWS, inView, reduced);
  const subs = useCountUp(SUBS, inView, reduced);
  const drawn = inView || reduced;

  return (
    <div ref={ref} className="relative sm:px-4 sm:py-6">
      <Toast {...mock.toasts[0]!} className="-top-1 right-0" delay="0s" />
      <Toast {...mock.toasts[1]!} className="bottom-0 -left-1" delay="-3s" />

      <figure
        aria-label={mock.label}
        className="rounded-card overflow-hidden bg-[#121418] p-5 shadow-[0_40px_80px_-40px_rgba(46,155,247,0.35)] ring-1 ring-white/10 md:p-6"
      >
        {/* Channel */}
        <div className="flex items-center gap-3">
          <SocialIcon platform="YouTube" className="size-9" />
          <div className="min-w-0">
            <p className="truncate font-medium">{mock.channel}</p>
            <p className="text-ink-soft truncate text-sm">{mock.handle}</p>
          </div>
          <span className="text-ink-soft rounded-pill ml-auto bg-white/[0.06] px-2.5 py-0.5 text-xs ring-1 ring-white/10">
            {mock.example}
          </span>
        </div>

        {/* Numbers */}
        <dl className="mt-5 grid grid-cols-3 gap-2">
          {[
            { label: mock.views, value: compact(views), chip: mock.viewsGrowth },
            { label: mock.subs, value: compact(subs), chip: mock.subsGrowth },
            { label: mock.posted, value: mock.postedValue },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl bg-white/[0.04] p-3 ring-1 ring-white/[0.06]">
              <dt className="text-ink-soft truncate text-xs">{s.label}</dt>
              <dd className="mt-1 text-xl font-medium tracking-[-0.03em] tabular-nums md:text-2xl">
                {s.value}
              </dd>
              {s.chip && (
                <dd className="text-build mt-0.5 text-xs font-semibold tabular-nums">{s.chip}</dd>
              )}
            </div>
          ))}
        </dl>

        {/* Views over 30 days: flat, then up from the day Content OS starts */}
        <div className="relative mt-5">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="cos-growth-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2E9BF7" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#2E9BF7" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[0.25, 0.5, 0.75].map((f) => (
              <line
                key={f}
                x1="0"
                x2={W}
                y1={H * f}
                y2={H * f}
                stroke="white"
                strokeOpacity="0.05"
              />
            ))}
            <g
              style={{
                clipPath: drawn ? 'inset(-10% -2% -10% -2%)' : 'inset(-10% 100% -10% -2%)',
                transition: reduced ? undefined : 'clip-path 1.6s cubic-bezier(0.22,1,0.36,1)',
              }}
            >
              <path d={area} fill="url(#cos-growth-fill)" />
              <path
                d={line}
                fill="none"
                stroke="#2E9BF7"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <circle cx={x(DAYS.length - 1)} cy={y(DAYS.at(-1)!)} r="4" fill="#2E9BF7" />
              <circle
                cx={x(DAYS.length - 1)}
                cy={y(DAYS.at(-1)!)}
                r="9"
                fill="#2E9BF7"
                opacity="0.25"
                className="motion-safe:animate-ping"
                style={{ transformOrigin: `${x(DAYS.length - 1)}px ${y(DAYS.at(-1)!)}px` }}
              />
            </g>
            <line
              x1={x(START)}
              x2={x(START)}
              y1="6"
              y2={H}
              stroke="#F3EFE4"
              strokeOpacity="0.35"
              strokeDasharray="3 4"
            />
          </svg>
          <span
            className="rounded-pill text-on-world bg-build absolute top-0 -translate-x-1/2 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap"
            style={{ left: `${(START / (DAYS.length - 1)) * 100}%` }}
          >
            {mock.start}
          </span>
        </div>

        {/* Posting calendar: now and then, then every day */}
        <div className="mt-5">
          <ol className="grid grid-cols-[repeat(15,minmax(0,1fr))] gap-1" aria-hidden="true">
            {DAYS.map((_, i) => (
              <li
                key={i}
                className={cn(
                  'aspect-square rounded-[4px] transition-colors duration-500',
                  POSTED.has(i) && drawn
                    ? i >= START
                      ? 'bg-build'
                      : 'bg-white/30'
                    : 'bg-white/[0.06]',
                )}
                style={{ transitionDelay: reduced ? undefined : `${i * 35}ms` }}
              />
            ))}
          </ol>
          <div className="text-ink-soft mt-2 flex justify-between text-xs">
            <span>{mock.before}</span>
            <span className="text-build font-medium">{mock.after}</span>
          </div>
        </div>
      </figure>
    </div>
  );
}
