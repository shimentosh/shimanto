'use client';

import { Icon } from '@shimanto/ui';
import { useEffect, useRef, useState } from 'react';

/**
 * A "watch the film" button over the hero's product picture: the film opens over the page and plays there,
 * so nobody is sent scrolling away from the top. Nothing downloads until it is pressed; Esc,
 * the close button or a press outside the film shuts it.
 */
export function FilmButton({
  src,
  poster,
  label,
  length,
  note,
  title,
  close,
}: {
  src: string;
  poster: string;
  /** The words on the button. */
  label: string;
  /** How long it runs, e.g. "1:30". */
  length: string;
  /** The small line under the words: what the film is. */
  note?: string;
  /** What the film is, for screen readers. */
  title: string;
  close: string;
}) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [open]);

  return (
    <>
      <span className="relative inline-block">
        {/* A dark halo, so the button reads over the busy screen behind it */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-16 -inset-y-12 -z-10 rounded-full bg-[radial-gradient(closest-side,rgba(5,5,7,0.8),transparent)]"
        />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group relative inline-flex rounded-full bg-[linear-gradient(110deg,rgba(255,122,69,0.85),rgba(255,255,255,0.14)_40%,rgba(255,255,255,0.08)_60%,rgba(116,211,156,0.75))] p-px shadow-[0_24px_70px_-18px_rgba(0,0,0,0.95),0_0_40px_-10px_rgba(253,65,5,0.45)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_28px_80px_-18px_rgba(0,0,0,0.95),0_0_50px_-8px_rgba(253,65,5,0.6)] active:translate-y-0 active:scale-[0.98]"
        >
          <span className="inline-flex items-center gap-3.5 rounded-full bg-[#0c0c0e]/90 py-2 pr-5 pl-2 text-left backdrop-blur-xl">
            <span className="relative grid size-12 shrink-0 place-items-center rounded-full bg-[linear-gradient(140deg,#ff8a4c,#fd4105_60%,#e23a00)] shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_8px_24px_-6px_rgba(253,65,5,0.8)] transition duration-300 group-hover:scale-105 md:size-[52px]">
              <span
                aria-hidden="true"
                className="absolute inset-0 animate-ping rounded-full bg-[#fd4105]/45 motion-reduce:hidden"
                style={{ animationDuration: '2.2s' }}
              />
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="relative ml-0.5 size-5 text-white"
              >
                <path
                  d="M8 5.6v12.8a1 1 0 0 0 1.5.86l10.2-6.4a1 1 0 0 0 0-1.72L9.5 4.74A1 1 0 0 0 8 5.6z"
                  fill="currentColor"
                />
              </svg>
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block text-[15px] font-semibold whitespace-nowrap text-white md:text-[16px]">
                {label}
              </span>
              {note && (
                <span className="mt-0.5 block text-[12.5px] whitespace-nowrap text-white/55">
                  {note}
                </span>
              )}
            </span>
            <span className="niche-latin ml-1 rounded-full bg-white/[0.08] px-2.5 py-1 text-[12px] font-semibold text-white/75 tabular-nums ring-1 ring-white/10">
              {length}
            </span>
          </span>
        </button>
      </span>

      {open && (
        <dialog
          ref={dialog}
          aria-label={title}
          onClose={() => setOpen(false)}
          onClick={(event) => {
            if (event.target === event.currentTarget) dialog.current?.close();
          }}
          className="m-auto w-[min(1100px,94vw)] max-w-none overflow-visible bg-transparent p-0 backdrop:bg-black/85 backdrop:backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label={close}
            className="absolute -top-12 right-0 grid size-10 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/15 transition hover:bg-white/20"
          >
            <Icon name="x" className="size-5" />
          </button>
          <video
            src={src}
            poster={poster}
            controls
            autoPlay
            playsInline
            className="block aspect-video w-full rounded-[16px] bg-black shadow-[0_40px_120px_-30px_rgba(0,0,0,1)] ring-1 ring-white/15"
          />
        </dialog>
      )}
    </>
  );
}
