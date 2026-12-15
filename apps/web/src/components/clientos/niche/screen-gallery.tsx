'use client';

/* eslint-disable @next/next/no-img-element -- demo screens on R2, 2880×1800 */
import { Icon, cn } from '@shimanto/ui';
import { useEffect, useMemo, useRef, useState } from 'react';

export type GalleryCopy = {
  open: string;
  hint: string;
  title: string;
  all: string;
  close: string;
  back: string;
  prev: string;
  next: string;
  base: string;
  groups: Array<{ name: string; screens: Array<[file: string, label: string]> }>;
};

/**
 * Every screen of the running demo, one button away: a full-screen gallery grouped by area, with
 * a filter per group; a screen opens full size, with arrows (and the keyboard) to step through.
 * The images load only once the gallery is open, and lazily as it scrolls.
 */
export function ScreenGallery({ copy }: { copy: GalleryCopy }) {
  const screens = useMemo(
    () =>
      copy.groups.flatMap((group) =>
        group.screens.map(([file, label]) => ({
          src: `${copy.base}/${file}.png`,
          label,
          group: group.name,
        })),
      ),
    [copy],
  );
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<string | null>(null);
  const [view, setView] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;
    const d = dialog.current;
    if (d && !d.open) d.showModal();
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = overflow;
    };
  }, [open]);

  const shown = filter ? screens.filter((s) => s.group === filter) : screens;
  const step = (delta: number) =>
    setView((v) => (v === null ? v : (v + delta + screens.length) % screens.length));
  const current = view === null ? null : screens[view];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group mx-auto flex items-center gap-3.5 rounded-[20px] border border-white/10 bg-white/[0.03] py-3 pr-5 pl-3 text-left transition hover:border-[#74d39c]/40 hover:bg-white/[0.05]"
      >
        <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-[#74d39c]/[0.12] text-[#74d39c] ring-1 ring-[#74d39c]/25">
          <Icon name="grid" className="size-5" />
        </span>
        <span className="leading-tight">
          <span className="block text-[15px] font-semibold text-white md:text-[16px]">
            {copy.open.replace('{n}', String(screens.length))}
          </span>
          <span className="mt-0.5 block text-[12.5px] text-white/50 md:text-[13px]">
            {copy.hint}
          </span>
        </span>
        <Icon
          name="arrowRight"
          className="ml-1 size-4 shrink-0 text-white/40 transition group-hover:translate-x-0.5 group-hover:text-[#74d39c]"
        />
      </button>

      {open && (
        <dialog
          ref={dialog}
          onClose={() => {
            setOpen(false);
            setView(null);
          }}
          onCancel={(event) => {
            // Esc closes the big screen first, then the gallery.
            if (view !== null) {
              event.preventDefault();
              setView(null);
            }
          }}
          onKeyDown={(event) => {
            if (view === null) return;
            if (event.key === 'ArrowRight') step(1);
            if (event.key === 'ArrowLeft') step(-1);
          }}
          aria-label={copy.title}
          className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-[#07070a] p-0 text-white backdrop:bg-black/80"
        >
          <div className="flex h-full flex-col">
            {/* The bar: the title, the count, and close */}
            <div className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-3 md:px-8 md:py-4">
              {current ? (
                <button
                  type="button"
                  onClick={() => setView(null)}
                  aria-label={copy.back}
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-white/[0.06] text-white/80 ring-1 ring-white/10 transition hover:bg-white/[0.12] hover:text-white"
                >
                  <Icon name="arrowLeft" className="size-4" />
                </button>
              ) : (
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#74d39c] text-[#0b0b0d]">
                  <Icon name="grid" className="size-[18px]" />
                </span>
              )}
              <p className="min-w-0 flex-1 truncate text-[15px] font-semibold md:text-[17px]">
                {current ? (
                  <>
                    {current.label}
                    <span className="ml-2 font-normal text-white/40">{current.group}</span>
                  </>
                ) : (
                  <>
                    {copy.title}
                    <span className="niche-latin ml-2 font-normal text-white/40">
                      {shown.length}
                    </span>
                  </>
                )}
              </p>
              {current && view !== null && (
                <span className="niche-latin hidden text-[13px] text-white/45 tabular-nums sm:block">
                  {view + 1} / {screens.length}
                </span>
              )}
              <button
                type="button"
                onClick={() => dialog.current?.close()}
                aria-label={copy.close}
                className="grid size-10 shrink-0 place-items-center rounded-full bg-white/[0.06] text-white/80 ring-1 ring-white/10 transition hover:bg-white/[0.12] hover:text-white"
              >
                <Icon name="x" className="size-4" />
              </button>
            </div>

            {current && view !== null ? (
              /* One screen, as big as fits, with arrows either side */
              <div className="relative flex min-h-0 flex-1 items-center justify-center p-3 md:p-8">
                <img
                  key={current.src}
                  src={current.src}
                  alt={current.label}
                  width={2880}
                  height={1800}
                  decoding="async"
                  className="cos-fade max-h-full w-auto max-w-full rounded-[12px] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/10"
                />
                <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2 md:inset-x-auto md:inset-y-0 md:right-0 md:left-0 md:items-center md:justify-between md:px-3">
                  {(
                    [
                      [-1, 'arrowLeft', copy.prev],
                      [1, 'arrowRight', copy.next],
                    ] as const
                  ).map(([delta, icon, label]) => (
                    <button
                      key={delta}
                      type="button"
                      onClick={() => step(delta)}
                      aria-label={label}
                      className="grid size-11 place-items-center rounded-full bg-[#141417]/90 text-white ring-1 ring-white/15 backdrop-blur transition hover:bg-[#1c1c20]"
                    >
                      <Icon name={icon} className="size-4" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              /* The grid, with a filter per area */
              <div className="min-h-0 flex-1 overflow-y-auto">
                <div
                  role="group"
                  aria-label={copy.title}
                  className="flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 pt-4 pb-1 md:px-8 md:pt-6"
                >
                  {[null, ...copy.groups.map((g) => g.name)].map((name) => {
                    const count = name
                      ? screens.filter((s) => s.group === name).length
                      : screens.length;
                    const on = filter === name;
                    return (
                      <button
                        key={name ?? 'all'}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setFilter(name)}
                        className={cn(
                          'inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-[13.5px] font-medium whitespace-nowrap ring-1 transition',
                          on
                            ? 'bg-[#74d39c] text-[#0b0b0d] ring-[#74d39c]'
                            : 'bg-white/[0.04] text-white/75 ring-white/10 hover:bg-white/[0.08] hover:text-white',
                        )}
                      >
                        {name ?? copy.all}
                        <span
                          className={cn(
                            'niche-latin text-[12px]',
                            on ? 'text-black/55' : 'text-white/40',
                          )}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <ul className="grid grid-cols-1 gap-4 px-4 py-5 sm:grid-cols-2 md:gap-5 md:px-8 lg:grid-cols-3 xl:grid-cols-4">
                  {shown.map((screen) => (
                    <li key={screen.src}>
                      <button
                        type="button"
                        onClick={() => setView(screens.indexOf(screen))}
                        className="group block w-full text-left"
                      >
                        <span className="block overflow-hidden rounded-[12px] bg-white/[0.04] ring-1 ring-white/10 transition group-hover:ring-[#74d39c]/50">
                          <img
                            src={screen.src}
                            alt=""
                            width={2880}
                            height={1800}
                            loading="lazy"
                            decoding="async"
                            className="block aspect-[16/10] h-auto w-full object-cover object-top transition duration-300 group-hover:scale-[1.02]"
                          />
                        </span>
                        <span className="mt-2 flex items-baseline gap-2 px-0.5">
                          <span className="text-[14px] font-medium text-white">{screen.label}</span>
                          {!filter && (
                            <span className="text-[12px] text-white/40">{screen.group}</span>
                          )}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </dialog>
      )}
    </>
  );
}
