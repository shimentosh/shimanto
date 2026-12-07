'use client';

import { usePrefersReducedMotion } from '@shimanto/ui';
import { useEffect, useRef, useState } from 'react';
import { PLAY_FILM, VideoDialog } from '@/components/content-os/media';

/**
 * The hero's window: the orders screen, silent and looping like a live view of the portal. It
 * starts by itself, has no controls and can't be pressed. The hero's "Watch the tour" button
 * opens the full film, with sound, in a dialog. With reduced motion it holds on its still.
 */
export function HeroFilm({
  loop,
  poster,
  full,
  fullPoster,
  title,
  closeLabel,
}: {
  /** The loop in two sizes: `small` for phones, `large` for everything wider. */
  loop: { small: string; large: string };
  poster: string;
  /** The tour that "Watch the tour" opens. */
  full: string;
  fullPoster: string;
  title: string;
  closeLabel: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const still = usePrefersReducedMotion();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const play = () => setOpen(true);
    window.addEventListener(PLAY_FILM, play);
    return () => window.removeEventListener(PLAY_FILM, play);
  }, []);

  // Hold while the tour plays or motion is reduced; otherwise keep it running.
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (open || still) el.pause();
    else el.play().catch(() => {});
  }, [open, still]);

  return (
    <>
      <div
        aria-hidden="true"
        className="relative aspect-[16/10] w-full overflow-hidden bg-[#141416]"
      >
        <video
          ref={video}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={poster}
          disablePictureInPicture
          disableRemotePlayback
          tabIndex={-1}
          className="pointer-events-none absolute inset-0 size-full object-cover"
        >
          <source src={loop.small} type="video/mp4" media="(max-width: 767px)" />
          <source src={loop.large} type="video/mp4" />
        </video>
      </div>
      {open && (
        <VideoDialog
          src={full}
          poster={fullPoster}
          title={title}
          aspect="16:9"
          closeLabel={closeLabel}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
