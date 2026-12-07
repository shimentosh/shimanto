'use client';

import { Icon, cn, useFinePointer, useInView, usePrefersReducedMotion } from '@shimanto/ui';
import { type ReactNode, useEffect, useRef, useState } from 'react';

/** The window event that starts the page's film (sent by PlayFilmButton). */
export const PLAY_FILM = 'cos-play-film';

/** A button that starts the page's film (StoryVideo) and brings it into view. */
export function PlayFilmButton({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event(PLAY_FILM))}
    >
      {children}
    </button>
  );
}

/**
 * A film behind a poster: nothing downloads until the visitor presses play. A film with a voice
 * (`sound`) starts with sound, since the press is the visitor's own gesture; one without starts
 * muted with controls.
 */
export function StoryVideo({
  src,
  poster,
  width,
  height,
  label,
  duration = '1:44',
  cta,
  sound = false,
  className,
}: {
  src: string;
  poster: string;
  width: number;
  height: number;
  label: string;
  /** Length on the play button, e.g. "1:34". */
  duration?: string;
  /** Words beside the length under the play button, e.g. "Watch the demo". */
  cta?: string;
  /** The film has a voice: play it with sound. */
  sound?: boolean;
  className?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  // "Watch the demo" elsewhere on the page starts the film here (see PlayFilmButton).
  useEffect(() => {
    const play = () => {
      setPlaying(true);
      frame.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    window.addEventListener(PLAY_FILM, play);
    return () => window.removeEventListener(PLAY_FILM, play);
  }, []);
  return (
    <div
      ref={frame}
      id="story"
      className={cn(
        'bg-night relative overflow-hidden rounded-[20px] shadow-[0_50px_140px_-40px_rgba(46,155,247,0.7),0_0_0_6px_rgba(255,255,255,0.03)] ring-1 ring-white/15 md:rounded-[28px]',
        className,
      )}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      {playing ? (
        <video
          src={src}
          poster={poster}
          width={width}
          height={height}
          controls
          autoPlay
          muted={!sound}
          playsInline
          className="size-full object-cover"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 size-full cursor-pointer"
          data-cursor="Play"
        >
          {/* A plain img: the poster is already web-sized, and next/image would add a request. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={poster}
            alt=""
            width={width}
            height={height}
            className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
          />
          {/* A soft vignette so the button reads on any poster */}
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_50%,rgba(0,0,0,0.15),rgba(0,0,0,0.6))] transition-opacity duration-500 group-hover:opacity-70"
          />
          <span className="absolute inset-0 grid place-items-center">
            <span className="flex flex-col items-center gap-4">
              <span className="relative grid size-20 place-items-center md:size-28">
                <span
                  aria-hidden="true"
                  className="bg-signal/40 absolute inset-0 rounded-full motion-safe:animate-ping motion-safe:[animation-duration:2.4s]"
                />
                <span
                  aria-hidden="true"
                  className="absolute -inset-3 rounded-full ring-1 ring-white/25 md:-inset-4"
                />
                <span className="relative grid size-full place-items-center rounded-full bg-gradient-to-b from-[#5cb5ff] to-[#1E7BF0] text-white shadow-[0_20px_60px_-10px_rgba(46,155,247,0.9),inset_0_1px_0_rgba(255,255,255,0.5)] transition-transform duration-300 group-hover:scale-110">
                  <Icon name="play" className="size-8 translate-x-0.5 md:size-11" />
                </span>
              </span>
              <span className="rounded-pill flex items-center gap-2 bg-black/55 px-4 py-2 text-sm font-medium text-white ring-1 ring-white/20 backdrop-blur md:text-base">
                <span className="sr-only">{label}</span>
                {cta && <span aria-hidden="true">{cta}</span>}
                {cta && <span aria-hidden="true" className="size-1 rounded-full bg-white/50" />}
                <span aria-hidden="true" className="tabular-nums">
                  {duration}
                </span>
              </span>
            </span>
          </span>
        </button>
      )}
    </div>
  );
}

/** A poster that turns into the video (with controls) when pressed; nothing loads before. */
export function Clip({
  video,
  poster,
  label,
  className,
}: {
  video: string;
  poster: string;
  label: string;
  className?: string;
}) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className={cn('relative overflow-hidden bg-black', className)}>
      {playing ? (
        <video
          src={video}
          poster={poster}
          controls
          autoPlay
          playsInline
          className="size-full object-cover"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 size-full"
          data-cursor="Play"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={poster} alt="" loading="lazy" className="size-full object-cover" />
          <span className="absolute inset-0 grid place-items-center bg-black/10 transition group-hover:bg-black/0">
            <span className="bg-signal grid size-14 place-items-center rounded-full text-[#0E0F0C] shadow-xl transition-transform group-hover:scale-110">
              <Icon name="play" className="size-6" />
              <span className="sr-only">{label}</span>
            </span>
          </span>
        </button>
      )}
    </div>
  );
}

/**
 * A silent preview that plays while it's on screen, unless `paused` (another card is hovered, a
 * player is open) or the visitor prefers reduced motion. Nothing downloads before it's in view.
 */
export function AutoVideo({
  src,
  poster,
  paused = false,
  className,
}: {
  src: string;
  poster: string;
  paused?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = usePrefersReducedMotion();
  const visible = useInView(ref, { once: false, rootMargin: '0px' });
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (visible && !reduced && !paused) void v.play().catch(() => undefined);
    else v.pause();
  }, [visible, reduced, paused]);
  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      className={cn('absolute inset-0 size-full object-cover', className)}
    />
  );
}

/** Swipe left / right on touch screens: calls `onStep(+1 | -1)`. */
export function useSwipe(onStep?: (delta: number) => void) {
  const start = useRef<number | null>(null);
  return {
    onTouchStart: (e: React.TouchEvent) => {
      start.current = e.touches[0]?.clientX ?? null;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      const x0 = start.current;
      const x1 = e.changedTouches[0]?.clientX;
      start.current = null;
      if (!onStep || x0 === null || x1 === undefined || Math.abs(x1 - x0) < 50) return;
      onStep(x1 < x0 ? 1 : -1);
    },
  };
}

/**
 * The original video, full screen: native controls (sound included), Esc or a click outside to
 * close. With `onStep` it's a gallery: arrows, ← / → keys and swipe move to the next video.
 */
export function VideoDialog({
  src,
  poster,
  title,
  aspect,
  closeLabel,
  onClose,
  onStep,
  prevLabel = 'Previous',
  nextLabel = 'Next',
  position,
}: {
  src: string;
  poster: string;
  title: string;
  aspect: string;
  closeLabel: string;
  onClose: () => void;
  onStep?: (delta: number) => void;
  prevLabel?: string;
  nextLabel?: string;
  /** e.g. "3 / 10". */
  position?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useSwipe(onStep);
  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
  }, []);
  const arrow = (delta: number) =>
    onStep && (
      <button
        type="button"
        onClick={() => onStep(delta)}
        aria-label={delta < 0 ? prevLabel : nextLabel}
        className={cn(
          'absolute top-1/2 z-10 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#0E0F0C] shadow-xl transition hover:bg-white',
          delta < 0 ? 'left-2 md:-left-16' : 'right-2 md:-right-16',
        )}
      >
        <Icon name={delta < 0 ? 'arrowLeft' : 'arrowRight'} className="size-5" />
      </button>
    );
  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      onKeyDown={(e) => {
        if (!onStep) return;
        if (e.key === 'ArrowRight') onStep(1);
        if (e.key === 'ArrowLeft') onStep(-1);
      }}
      aria-label={title}
      className="lightbox m-auto max-h-[94dvh] w-[min(94vw,1200px)] overflow-visible bg-transparent p-0 text-[#F3EFE4] backdrop:bg-black/85 backdrop:backdrop-blur-sm"
    >
      <div className="lightbox-media flex flex-col items-center gap-4" {...swipe}>
        <div className="relative flex w-full justify-center">
          {arrow(-1)}
          <video
            key={src}
            src={src}
            poster={poster}
            autoPlay
            controls
            playsInline
            className={cn(
              'rounded-[18px] bg-black shadow-2xl',
              aspect === '16:9'
                ? 'aspect-video w-full'
                : aspect === '4:5'
                  ? 'aspect-[4/5] h-[82dvh] max-w-full'
                  : 'aspect-[9/16] h-[82dvh] max-w-full',
            )}
          />
          {arrow(1)}
        </div>
        <div className="flex w-full max-w-[640px] items-center justify-between gap-4">
          <p className="font-medium">
            {title}
            {position && <span className="ml-3 font-mono text-sm text-[#B9B4A7]">{position}</span>}
          </p>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="rounded-full px-4 py-2 text-sm font-medium ring-1 ring-white/20 hover:bg-white/10"
          >
            {closeLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}

/** A card playing its silent preview; `onOpen` on click. Fades while another card is hovered. */
function PreviewCard({
  video,
  poster,
  title,
  onOpen,
  onHover,
  dimmed = false,
  paused = false,
  className,
}: {
  video: string;
  poster: string;
  title: string;
  onOpen: () => void;
  onHover?: (hovering: boolean) => void;
  dimmed?: boolean;
  paused?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      onMouseEnter={() => onHover?.(true)}
      onMouseLeave={() => onHover?.(false)}
      aria-label={title}
      data-cursor="Play"
      className={cn(
        'group relative block w-full overflow-hidden bg-black transition-opacity duration-300',
        dimmed && 'opacity-35',
        className,
      )}
    >
      <AutoVideo src={video} poster={poster} paused={paused || dimmed} />
      <span className="absolute right-2.5 bottom-2.5 grid size-9 place-items-center rounded-full bg-white text-[#0E0F0C] shadow-lg transition group-hover:scale-110">
        <Icon name="play" className="size-4" />
      </span>
    </button>
  );
}

/** One video card that opens its original full screen. */
export function HoverClip({
  video,
  poster,
  full,
  title,
  aspect,
  closeLabel,
  className,
}: {
  video: string;
  poster: string;
  full: string;
  title: string;
  aspect: string;
  closeLabel: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <PreviewCard
        video={video}
        poster={poster}
        title={title}
        onOpen={() => setOpen(true)}
        className={className}
      />
      {open && (
        <VideoDialog
          src={full}
          poster={poster}
          title={title}
          aspect={aspect}
          closeLabel={closeLabel}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

/**
 * A masonry of video cards sharing one full-screen player: open any, then slide through the rest
 * (arrows, keys, swipe).
 */
export function ClipGallery({
  items,
  labels,
  className,
}: {
  items: Array<{
    id: string;
    title: string;
    body: string;
    aspect: string;
    video: string;
    poster: string;
    full: string;
  }>;
  labels: { close: string; prev: string; next: string };
  className?: string;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const hover = useFinePointer();
  const current = open === null ? null : items[open];
  return (
    <>
      <ul className={className}>
        {items.map((item, i) => (
          <li key={item.id}>
            <PreviewCard
              video={item.video}
              poster={item.poster}
              title={item.title}
              onOpen={() => setOpen(i)}
              onHover={(on) => hover && setHovered(on ? item.id : null)}
              dimmed={hovered !== null && hovered !== item.id}
              paused={open !== null}
              // Same shape in the grid; the player shows each clip at its own shape.
              className="aspect-[9/16] rounded-[18px] ring-1 ring-white/10"
            />
            <p className="mt-2.5 font-medium">{item.title}</p>
            <p className="text-ink-soft text-[13px] leading-snug">{item.body}</p>
          </li>
        ))}
      </ul>
      {current && open !== null && (
        <VideoDialog
          src={current.full}
          poster={current.poster}
          title={current.title}
          aspect={current.aspect}
          closeLabel={labels.close}
          prevLabel={labels.prev}
          nextLabel={labels.next}
          position={`${open + 1} / ${items.length}`}
          onClose={() => setOpen(null)}
          onStep={(delta) =>
            setOpen((o) => (o === null ? o : (o + delta + items.length) % items.length))
          }
        />
      )}
    </>
  );
}
