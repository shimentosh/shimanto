'use client';

/* eslint-disable @next/next/no-img-element -- ClientOS screens on R2, pre-sized */
import { Icon, cn } from '@shimanto/ui';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import type { Slide, SlideKey, Spot } from '@/content/clientos-bd-niches';
import { type GuideCopy, GuideDialog } from './guide-dialog';

const pad2 = (n: number) => String(n).padStart(2, '0');

type Labels = { slidePain: string; slideFix: string };

/** A macOS window around a desktop screen. */
function Window({ url, children }: { url: string; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-[12px] bg-[#0f0f12] shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_50px_120px_-40px_rgba(0,0,0,0.95)] md:rounded-[16px]">
      <div className="flex h-7 items-center border-b border-white/[0.06] bg-[#17171a] px-3 md:h-9 md:px-4">
        <span className="flex w-12 gap-1.5">
          {['#ff5f57', '#febc2e', '#28c840'].map((color) => (
            <span
              key={color}
              className="size-2.5 rounded-full md:size-3"
              style={{ backgroundColor: color }}
            />
          ))}
        </span>
        <span className="niche-latin mx-auto max-w-[70%] truncate rounded-[6px] bg-white/[0.06] px-3 py-0.5 text-[11px] text-white/50 md:text-xs">
          {url}
        </span>
        <span className="w-12" />
      </div>
      {children}
    </div>
  );
}

/**
 * ClientOS as a walkthrough you scroll: the whole screen, as large as the window allows, stays
 * pinned while the page scrolls, and every stretch of scrolling brings the next screen in.
 * Numbered dots mark the parts worth a look; pressing one, or the screen, opens the full-screen
 * guide, which walks through those parts one at a time. Nothing moves by itself.
 */
export function FeatureSlider({
  slides,
  guides,
  labels,
  guide,
  bookHref,
  phone,
  face,
}: {
  slides: Slide[];
  guides: Record<SlideKey, Spot[]>;
  labels: Labels;
  guide: GuideCopy & { hint: string };
  bookHref: string;
  phone: { display: string; tel: string };
  face: ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState<{ slide: number; spot: number } | null>(null);
  const outer = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const total = slides.length;
  const current = slides[index]!;
  const spots = guides[current.key];

  useEffect(() => {
    let frame = 0;
    const pick = () => {
      frame = 0;
      const node = outer.current;
      if (!node) return;
      // How far through the tall track the page is, from 0 to 1, in equal stretches per screen.
      // The stretch is how long the panel stays pinned: the track's height less the panel's own.
      const rect = node.getBoundingClientRect();
      const pinned = panel.current;
      const top = pinned ? parseFloat(getComputedStyle(pinned).top) || 0 : 0;
      const range = rect.height - (pinned ? pinned.offsetHeight : window.innerHeight);
      const progress = range > 0 ? Math.min(1, Math.max(0, (top - rect.top) / range)) : 0;
      setIndex(Math.min(total - 1, Math.floor(progress * total)));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(pick);
    };
    pick();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [total]);

  return (
    <>
      {/* Every screen as text, for screen readers: the pinned view below shows one at a time */}
      <ol className="sr-only">
        {slides.map((item) => (
          <li key={item.key}>
            <h3>{item.name}</h3>
            <p>
              {labels.slideFix}: {item.fix}
            </p>
            <p>
              {labels.slidePain}: {item.pain}
            </p>
            <ul>
              {guides[item.key].map((spot) => (
                <li key={spot.title}>
                  {spot.title}: {spot.body}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <div ref={outer} className="relative" style={{ height: `calc(${total * 65}vh + 100vh)` }}>
        <div
          ref={panel}
          className="sticky top-[96px] flex flex-col pb-4 md:top-[88px] md:h-[calc(100dvh-180px)]"
        >
          {/* The bar: where we are, and the guide on the right */}
          <div className="flex items-center gap-3 md:gap-4">
            <div className="niche-latin flex flex-1 items-center gap-3 text-[12px] font-semibold tracking-[0.12em] text-white/40">
              <span aria-hidden="true" className="whitespace-nowrap">
                <span className="text-[#74d39c]">{pad2(index + 1)}</span> / {pad2(total)}
              </span>
              <span className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                <span
                  className="block h-full rounded-full bg-[#74d39c] shadow-[0_0_10px_rgba(116,211,156,0.7)] transition-[width] duration-500 motion-reduce:transition-none"
                  style={{ width: `${((index + 1) / total) * 100}%` }}
                />
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen({ slide: index, spot: 0 })}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-white/[0.05] pr-3.5 pl-3 text-[12.5px] font-medium whitespace-nowrap text-white/85 ring-1 ring-white/10 transition hover:bg-white/[0.1] hover:text-white md:h-9 md:text-[13.5px]"
            >
              <Icon name="eye" className="size-3.5 text-[#74d39c] md:size-4" />
              {guide.open}
            </button>
          </div>

          {/* The screen, as wide as the height allows */}
          <div className="flex items-center justify-center py-3.5 md:min-h-0 md:flex-1 md:py-5">
            <div className="relative mx-auto w-full md:max-w-[calc((100dvh-410px)*1.6)]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[8%] -bottom-6 h-24 rounded-full bg-[radial-gradient(closest-side,rgba(116,211,156,0.22),transparent)] blur-2xl"
              />
              <Window url={current.url}>
                <div className="relative aspect-[16/10]">
                  {slides.map((item, i) => (
                    <img
                      key={item.key}
                      src={item.desktop.src}
                      srcSet={`${item.desktop.small} 900w, ${item.desktop.src} 1600w`}
                      sizes="(max-width: 767px) 94vw, 1100px"
                      width={item.desktop.width}
                      height={item.desktop.height}
                      alt=""
                      loading={i < 2 ? 'eager' : 'lazy'}
                      decoding="async"
                      className={cn(
                        'absolute inset-0 size-full object-cover transition duration-500 ease-out motion-reduce:transition-none',
                        i === index ? 'scale-100 opacity-100' : 'scale-[1.015] opacity-0',
                      )}
                    />
                  ))}
                  {/* The whole screen opens the guide */}
                  <button
                    type="button"
                    onClick={() => setOpen({ slide: index, spot: 0 })}
                    aria-label={`${guide.open}: ${current.name}`}
                    className="group absolute inset-0 cursor-zoom-in"
                  >
                    <span className="absolute right-3 bottom-3 hidden items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-[12px] text-white/85 opacity-0 ring-1 ring-white/15 backdrop-blur transition group-hover:opacity-100 md:inline-flex">
                      <Icon name="eye" className="size-3.5" />
                      {guide.hint}
                    </span>
                  </button>
                  {/* The parts worth a look, numbered as the guide numbers them */}
                  {spots.map((spot, i) => (
                    <button
                      key={`${current.key}-${spot.title}`}
                      type="button"
                      onClick={() => setOpen({ slide: index, spot: i })}
                      aria-label={`${i + 1}. ${spot.title}`}
                      className="cos-fade group/pin absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center md:size-8"
                      style={{
                        left: `${Math.min(97, Math.max(3, spot.x + 1.5))}%`,
                        top: `${Math.min(95, Math.max(5, spot.y + 2.5))}%`,
                        animationDelay: `${150 + i * 120}ms`,
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 hidden animate-ping rounded-full bg-[#74d39c]/50 motion-reduce:hidden md:block"
                        style={{ animationDuration: '2.4s', animationDelay: `${i * 300}ms` }}
                      />
                      <span className="niche-latin relative grid size-4 place-items-center rounded-full bg-[#74d39c] text-[9px] font-bold text-[#0b0b0d] shadow-[0_0_0_2px_rgba(9,9,11,0.75),0_0_10px_rgba(116,211,156,0.7)] transition group-hover/pin:scale-110 md:size-6 md:text-[12px] md:shadow-[0_0_0_3px_rgba(9,9,11,0.7),0_0_18px_rgba(116,211,156,0.9)]">
                        {i + 1}
                      </span>
                    </button>
                  ))}
                </div>
              </Window>
            </div>
          </div>

          {/* What this screen is, and its numbered parts */}
          <div className="grid gap-3 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-start md:gap-8">
            <div key={current.key} aria-hidden="true" className="cos-fade flex gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#74d39c]/12 text-[#74d39c] ring-1 ring-[#74d39c]/30 md:size-10">
                <Icon name={current.icon} className="size-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="text-[19px] leading-tight font-semibold text-white md:text-[23px]">
                  {current.name}
                </p>
                <p className="mt-1 text-[14px] text-white/60 md:text-[15px]">{current.fix}</p>
              </div>
            </div>
            <ol key={`${current.key}-spots`} className="flex flex-wrap gap-1.5 md:justify-end">
              {spots.map((spot, i) => (
                <li key={spot.title}>
                  <button
                    type="button"
                    onClick={() => setOpen({ slide: index, spot: i })}
                    className="cos-fade inline-flex items-center gap-2 rounded-full bg-white/[0.04] py-1 pr-3 pl-1 text-[13px] text-white/75 ring-1 ring-white/[0.08] transition hover:bg-white/[0.08] hover:text-white"
                    style={{ animationDelay: `${i * 60}ms` }}
                  >
                    <span className="niche-latin grid size-5 place-items-center rounded-full bg-[#74d39c]/15 text-[11px] font-bold text-[#74d39c]">
                      {i + 1}
                    </span>
                    {spot.title}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {open && (
        <GuideDialog
          slides={slides}
          guides={guides}
          start={open}
          copy={guide}
          bookHref={bookHref}
          phone={phone}
          face={face}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}
