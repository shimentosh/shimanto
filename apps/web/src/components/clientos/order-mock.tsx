'use client';

import { Icon, cn, useInView, usePrefersReducedMotion } from '@shimanto/ui';
import { useEffect, useRef, useState } from 'react';
import type { ClientOsBdCopy } from '@/content/clientos-bd';
import { glow } from './parts';

/** A browser window's top bar, with the portal's own address in it. */
export function BrowserBar({ url }: { url: string }) {
  return (
    <div className="flex items-center gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
      <span aria-hidden="true" className="flex gap-1.5">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
      </span>
      <span className="text-ink-soft flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-[8px] bg-black/30 px-3 py-1 font-mono text-[11px]">
        <Icon name="lock" className="size-3 shrink-0 text-[#8FD464]" />
        <span className="truncate">{url}</span>
      </span>
    </div>
  );
}

/**
 * An order page from the client's side, moving through its statuses on its own while it's on
 * screen: paid, brief, in progress, delivered (with files and a revision request), completed.
 * Holds on "delivered" for anyone who prefers reduced motion. Decorative example data.
 */
export function OrderMock({ mock }: { mock: ClientOsBdCopy['flow']['mock'] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const visible = useInView(ref, { once: false, rootMargin: '0px' });
  const last = mock.statuses.length - 1;
  const [step, setStep] = useState(3);

  useEffect(() => {
    if (reduced || !visible) return;
    const timer = window.setInterval(() => setStep((s) => (s >= last ? 0 : s + 1)), 2200);
    return () => window.clearInterval(timer);
  }, [reduced, visible, last]);

  const delivered = step >= 3;
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="rounded-card relative overflow-hidden bg-[#121110] shadow-[0_60px_140px_-50px_rgba(46,155,247,0.45)] ring-1 ring-white/15"
    >
      <BrowserBar url={mock.url} />
      <div className="p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-xs text-[#8FD464]">{mock.order}</p>
            <p className="mt-1 text-lg leading-snug font-medium">{mock.service}</p>
            <p className="text-ink-soft text-sm">{mock.client}</p>
          </div>
          <p className="text-2xl font-semibold tracking-[-0.03em] tabular-nums">{mock.total}</p>
        </div>

        {/* The status track */}
        <ol className="mt-6 grid grid-cols-5 gap-1.5">
          {mock.statuses.map((status, i) => (
            <li key={status} className="min-w-0">
              <span
                className={cn(
                  'block h-1.5 rounded-full transition-colors duration-500',
                  i <= step ? glow : 'bg-white/10',
                )}
              />
              <span
                className={cn(
                  'mt-2 block truncate text-[11px] transition-colors duration-500 sm:text-xs',
                  i === step ? 'font-semibold text-[#F3EFE4]' : 'text-ink-soft',
                )}
              >
                {status}
              </span>
            </li>
          ))}
        </ol>

        {/* The hand-over: files, then the client's answer */}
        <div
          className={cn(
            'mt-6 grid gap-3 transition-opacity duration-500',
            delivered ? 'opacity-100' : 'opacity-35',
          )}
        >
          <ul className="grid gap-2 sm:grid-cols-2">
            {mock.files.map((file) => (
              <li
                key={file}
                className="flex items-center gap-2.5 rounded-[12px] bg-white/[0.04] px-3 py-2.5 ring-1 ring-white/10"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-[#2E9BF7]/20 text-[#7cc4ff]">
                  <Icon name="file" className="size-4" />
                </span>
                <span className="min-w-0 truncate text-sm">{file}</span>
                <Icon name="download" className="text-ink-soft ml-auto size-4 shrink-0" />
              </li>
            ))}
          </ul>
          <div className="flex items-start gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#8FD464]/20 text-xs font-semibold text-[#8FD464]">
              NT
            </span>
            <div className="min-w-0 rounded-[14px] rounded-tl-[4px] bg-white/[0.06] px-3.5 py-2.5 ring-1 ring-white/10">
              <p className="text-sm leading-snug">{mock.message}</p>
              {step === 3 && (
                <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#febc2e]/15 px-2 py-0.5 text-[11px] font-medium text-[#febc2e]">
                  <Icon name="repeat" className="size-3" />
                  {mock.revision}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-4 text-sm">
          <span className="text-ink-soft flex items-center gap-2">
            <Icon name="receipt" className="size-4" />
            {mock.invoice}
          </span>
          <span className="flex gap-0.5 text-[#febc2e]">
            {Array.from({ length: 5 }, (_, i) => (
              <span
                key={i}
                className={cn(
                  'transition-opacity duration-500',
                  step === last ? 'opacity-100' : 'opacity-20',
                )}
              >
                ★
              </span>
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}
