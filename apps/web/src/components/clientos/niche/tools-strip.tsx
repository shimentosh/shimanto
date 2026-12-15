'use client';

/* eslint-disable @next/next/no-img-element -- small brand SVGs */
import { cn } from '@shimanto/ui';
import { useEffect, useState } from 'react';

export type StripTool = {
  label: string;
  logo: string;
  /** What ClientOS does instead, said in a few words: the line that appears when it's picked. */
  fix: string;
};

/**
 * The promise as an explainer, right under the headline: the tools the buyer juggles now as grey
 * logo tiles, a line, and ClientOS's mark with the line that sums it up. Point at a tool (or tap
 * it) and it lights up in its own colours, the line runs green into ClientOS, and the caption
 * says what replaces it there. Left alone it walks through them by itself, unless the reader
 * prefers less motion.
 */
export function ToolsStrip({ tools, caption }: { tools: StripTool[]; caption: string }) {
  const [active, setActive] = useState<number | null>(null);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (held || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(
      () => setActive((i) => (i === null ? 0 : i + 1 < tools.length ? i + 1 : null)),
      2200,
    );
    return () => window.clearInterval(id);
  }, [held, tools.length]);

  const pick = (i: number | null) => {
    setHeld(i !== null);
    setActive(i);
  };
  const tool = active === null ? undefined : tools[active];

  return (
    <div
      className="mx-auto mt-6 flex w-fit max-w-full flex-wrap items-center justify-center gap-x-2.5 gap-y-2 md:mt-8 md:flex-nowrap md:gap-x-3 md:rounded-full md:bg-white/[0.03] md:p-1.5 md:pr-4 md:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] md:ring-1 md:ring-white/[0.08] md:backdrop-blur"
      onMouseLeave={() => pick(null)}
    >
      <ul className="flex items-center gap-1">
        {tools.map((t, i) => {
          const on = i === active;
          return (
            <li key={t.label}>
              <button
                type="button"
                aria-pressed={on}
                aria-label={`${t.label}: ${t.fix}`}
                onMouseEnter={() => pick(i)}
                onFocus={() => pick(i)}
                onClick={() => pick(on ? null : i)}
                className={cn(
                  'grid size-8 place-items-center rounded-full ring-1 transition duration-300',
                  on
                    ? 'bg-white shadow-[0_0_18px_-4px_rgba(116,211,156,0.7)] ring-[#74d39c]/60'
                    : 'bg-white/[0.05] ring-white/10 hover:bg-white/[0.08]',
                )}
              >
                <img
                  src={t.logo}
                  alt=""
                  width={16}
                  height={16}
                  className={cn(
                    'size-4 object-contain transition duration-300',
                    !on && 'opacity-45 brightness-0 invert',
                  )}
                />
              </button>
            </li>
          );
        })}
      </ul>

      {/* The line from the tool into ClientOS: faint at rest, green and running when one is picked */}
      <span aria-hidden="true" className="relative hidden w-8 items-center md:flex">
        <span
          className={cn(
            'h-px flex-1 transition duration-300',
            tool
              ? 'bg-[#74d39c] shadow-[0_0_8px_rgba(116,211,156,0.9)]'
              : 'bg-[linear-gradient(90deg,rgba(255,255,255,0.1),rgba(116,211,156,0.9))]',
          )}
        />
        <span className="size-0 border-y-[4px] border-l-[6px] border-y-transparent border-l-[#74d39c]" />
        {tool && (
          <span
            key={active}
            className="absolute top-1/2 left-0 size-1.5 -translate-y-1/2 animate-[strip-run_1.1s_ease-in-out_infinite] rounded-full bg-white shadow-[0_0_8px_#74d39c] motion-reduce:hidden"
          />
        )}
      </span>
      <span aria-hidden="true" className="flex basis-full flex-col items-center md:hidden">
        <span
          className={cn(
            'h-4 w-px transition duration-300',
            tool
              ? 'bg-[#74d39c]'
              : 'bg-[linear-gradient(180deg,rgba(255,255,255,0.1),rgba(116,211,156,0.9))]',
          )}
        />
        <span className="size-0 border-x-[4px] border-t-[6px] border-x-transparent border-t-[#74d39c]" />
      </span>

      <span className="flex min-w-0 items-center gap-2">
        <span
          className={cn(
            'grid size-8 shrink-0 place-items-center rounded-full bg-[#17171b] ring-1 transition duration-300',
            tool
              ? 'shadow-[0_0_24px_-6px_rgba(116,211,156,0.7)] ring-[#74d39c]/60'
              : 'shadow-[0_0_20px_-8px_rgba(116,211,156,0.5)] ring-[#74d39c]/30',
          )}
        >
          <img src="/clientos/mark.svg" alt="ClientOS" width={16} height={16} className="size-4" />
        </span>
        {/* A fixed width on desktop, so the capsule doesn't jump as the line changes */}
        <span
          className="grid min-w-0 text-left md:min-w-[10.5rem]"
          aria-live={held ? 'polite' : 'off'}
        >
          <span
            key={tool?.label ?? 'all'}
            className="animate-[strip-in_0.35s_ease-out] truncate text-[14px] font-medium text-[#a6e6c1] md:text-[15px]"
          >
            {tool ? tool.fix : caption}
          </span>
        </span>
      </span>
    </div>
  );
}
