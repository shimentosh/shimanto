'use client';

import { Icon } from '@shimanto/ui';
import { useState } from 'react';
import type { ContentOsCopy } from '@/content/content-os';
import { INSPIRATION } from '@/content/content-os/inspiration';

const STEP = 6;

/**
 * Other creators' reels, through Instagram's own embed, a few at a time (each embed is a full
 * Instagram page, so they load lazily and more come on request). Credited to their makers; the
 * section's intro says they are inspiration, not work made with Content OS.
 */
export function Inspiration({ copy }: { copy: ContentOsCopy['inspo'] }) {
  const [count, setCount] = useState(STEP);
  return (
    <div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {INSPIRATION.slice(0, count).map((reel) => (
          <li
            key={reel.id}
            className="rounded-card overflow-hidden bg-white/[0.03] ring-1 ring-white/10"
          >
            <iframe
              src={`https://www.instagram.com/p/${reel.id}/embed/`}
              title={copy.by.replace('{name}', reel.by)}
              loading="lazy"
              allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
              allowFullScreen
              className="h-[560px] w-full border-0 bg-white"
            />
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <p className="truncate text-sm font-medium">{copy.by.replace('{name}', reel.by)}</p>
              <a
                href={`https://www.instagram.com/p/${reel.id}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink-soft inline-flex shrink-0 items-center gap-1.5 text-sm hover:text-[#F3EFE4]"
              >
                {copy.open}
                <Icon name="external" className="size-3.5" />
              </a>
            </div>
          </li>
        ))}
      </ul>
      {count < INSPIRATION.length && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => setCount((n) => n + STEP)}
            className="rounded-pill text-ink-soft cursor-pointer px-5 py-2.5 text-sm font-medium ring-1 ring-white/15 hover:text-[#F3EFE4]"
          >
            {copy.more} · {INSPIRATION.length - count}
          </button>
        </div>
      )}
    </div>
  );
}
