'use client';

import { Icon, cn } from '@shimanto/ui';
import { useId, useState } from 'react';
import type { StartCopy, StartVisuals } from '@/content/content-os/start';
import { AiMark } from './ai-marks';
import { pressDark } from './press';
import { AppWindow } from './start-visuals';

/**
 * Claude / Codex / Antigravity, each with its logo: the plan it needs, how to open Content OS in
 * it (in words and as a little drawing of the app), and where to get it.
 */
export function PlatformTabs({
  platforms,
  app,
}: {
  platforms: StartCopy['platforms'];
  app: StartVisuals['app'];
}) {
  const [active, setActive] = useState(platforms.items[0]!.id);
  const id = useId();
  const p = platforms.items.find((item) => item.id === active)!;

  return (
    <div>
      <p className="text-ink-soft text-sm font-medium">{platforms.label}</p>
      <div
        role="tablist"
        aria-label={platforms.label}
        className="mt-3 grid grid-cols-3 gap-1.5 rounded-[18px] bg-white/[0.04] p-1.5 ring-1 ring-white/10"
      >
        {platforms.items.map((item) => {
          const on = item.id === active;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`${id}-${item.id}-tab`}
              aria-selected={on}
              aria-controls={`${id}-${item.id}-panel`}
              onClick={() => setActive(item.id)}
              className={cn(
                'flex min-w-0 flex-col items-center gap-1.5 rounded-[14px] px-2 py-3 text-center transition sm:flex-row sm:justify-center sm:gap-2.5 sm:text-left',
                on
                  ? 'ring-signal/60 bg-white/[0.1] text-[#F3EFE4] shadow-[0_8px_24px_-12px_rgba(46,155,247,0.6)] ring-1'
                  : 'text-ink-soft hover:bg-white/[0.05] hover:text-[#F3EFE4]',
              )}
            >
              <span
                className={cn(
                  'grid size-9 shrink-0 place-items-center rounded-[11px] transition',
                  on ? 'bg-[#141618]' : 'bg-white/[0.05] opacity-80',
                )}
              >
                <AiMark app={item.id} className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-[15px] leading-tight font-medium">{item.name}</span>
                <span className="block truncate text-xs opacity-70">{item.by}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`${id}-${p.id}-panel`}
        aria-labelledby={`${id}-${p.id}-tab`}
        className="mt-4 grid gap-5 rounded-[20px] bg-white/[0.03] p-4 ring-1 ring-white/10 md:grid-cols-[minmax(0,1fr)_300px] md:p-6"
      >
        <div className="grid content-start gap-4">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-ink-soft">{platforms.plan}:</span>
            <span className="font-medium">{p.plan}</span>
            <span
              className={cn(
                'rounded-pill inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium',
                p.free ? 'bg-build/15 text-build' : 'bg-spark/15 text-spark',
              )}
            >
              <Icon name={p.free ? 'check' : 'info'} className="size-3.5" />
              {p.free ? platforms.freeOk : platforms.freeNo}
            </span>
          </div>
          <ol className="grid gap-2.5">
            {p.steps.map((step, i) => (
              <li key={step} className="flex gap-3 text-[16px] leading-snug">
                <span
                  aria-hidden="true"
                  className={cn(
                    pressDark,
                    'grid size-7 shrink-0 place-items-center rounded-[9px] font-mono text-xs',
                  )}
                >
                  {i + 1}
                </span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
          {p.tip && (
            <p className="bg-idea/10 ring-idea/25 flex gap-2.5 rounded-[14px] px-4 py-3 text-[15px] leading-snug ring-1">
              <Icon name="bulb" className="text-idea mt-0.5 size-4 shrink-0" />
              {p.tip}
            </p>
          )}
          <a
            href={p.link.href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              pressDark,
              'inline-flex h-11 w-fit items-center gap-2.5 rounded-[14px] px-4 text-sm font-medium',
            )}
          >
            <AiMark app={p.id} className="size-4" />
            {p.link.label}
            <Icon name="external" className="text-ink-soft size-3.5" />
          </a>
        </div>
        <AppWindow v={app} app={p.name} mark={<AiMark app={p.id} className="size-3.5" />} />
      </div>
    </div>
  );
}
