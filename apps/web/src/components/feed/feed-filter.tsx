'use client';

import { cn } from '@shimanto/ui';
import { type ReactNode, useState } from 'react';

/**
 * Tabs over a list, filtered in the browser: "All" and one tab per group that has something in
 * it. The rows are rendered on the server and passed in.
 */
export function FeedFilter({
  label,
  items,
  sticky = true,
}: {
  label: string;
  items: Array<{ key: string; group: string; node: ReactNode }>;
  /** Stick under the page's bar while scrolling. */
  sticky?: boolean;
}) {
  const groups = [...new Set(items.map((i) => i.group))];
  const [tab, setTab] = useState('All');
  const shown = tab === 'All' ? items : items.filter((i) => i.group === tab);

  return (
    <div>
      {groups.length > 1 && (
        <div
          role="tablist"
          aria-label={label}
          className={cn(
            'bg-canvas/85 border-ink/10 z-10 flex [scrollbar-width:none] overflow-x-auto border-b backdrop-blur-xl',
            sticky && 'sticky top-[calc(4rem+53px)] lg:top-[53px]',
          )}
        >
          {['All', ...groups].map((g) => (
            <button
              key={g}
              type="button"
              role="tab"
              aria-selected={tab === g}
              onClick={() => setTab(g)}
              className={cn(
                'hover:bg-ink/[0.05] relative shrink-0 grow px-4 py-3 text-[15px] whitespace-nowrap transition-colors',
                tab === g ? 'text-ink font-semibold' : 'text-ink-soft',
              )}
            >
              {g}
              {tab === g && (
                <span
                  aria-hidden="true"
                  className="bg-build absolute bottom-0 left-1/2 h-1 w-12 -translate-x-1/2 rounded-full"
                />
              )}
            </button>
          ))}
        </div>
      )}
      <ul role="tabpanel">
        {shown.map((i) => (
          <li key={i.key}>{i.node}</li>
        ))}
      </ul>
    </div>
  );
}
