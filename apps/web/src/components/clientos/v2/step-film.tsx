'use client';

import { usePrefersReducedMotion } from '@shimanto/ui';
import { useEffect, useRef } from 'react';

/**
 * A step's panel when it has its own loop: a silent film with its own background and windows,
 * filling the panel and running by itself, with no controls. With reduced motion it holds on a
 * still that shows the screens.
 */
export function StepFilm({
  loop,
}: {
  /** The loop in two sizes, its first frame, and a still for reduced motion. */
  loop: { small: string; large: string; poster: string; still: string };
}) {
  const video = useRef<HTMLVideoElement>(null);
  const still = usePrefersReducedMotion();

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (still) el.pause();
    else el.play().catch(() => {});
  }, [still]);

  return (
    <div aria-hidden="true" className="relative aspect-16/11 w-full overflow-hidden bg-[#06080c]">
      <video
        ref={video}
        autoPlay={!still}
        muted
        loop
        playsInline
        preload="metadata"
        poster={still ? loop.still : loop.poster}
        disablePictureInPicture
        disableRemotePlayback
        tabIndex={-1}
        className="pointer-events-none absolute inset-0 size-full object-cover"
      >
        {!still && (
          <>
            <source src={loop.small} type="video/mp4" media="(max-width: 767px)" />
            <source src={loop.large} type="video/mp4" />
          </>
        )}
      </video>
    </div>
  );
}
