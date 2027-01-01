'use client';

import { cn } from '@shimanto/ui';
import Link from 'next/link';
import { useState } from 'react';
import type { TimelineEntry, TimelineKind } from '@/lib/timeline-kinds';
import { TimelinePost } from './post';

const TABS: Array<{ id: 'all' | TimelineKind; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'update', label: 'Posts' },
  { id: 'article', label: 'Articles' },
  { id: 'tool', label: 'Tools' },
  { id: 'skill', label: 'AI skills' },
  { id: 'case', label: 'Case studies' },
];

const PAGE = 20;

/**
 * The home timeline: everything on the site, newest first, with tabs like a profile on X. Tabs
 * with nothing in them are left out.
 */
export function Timeline({ entries }: { entries: TimelineEntry[] }) {
  const [tab, setTab] = useState<'all' | TimelineKind>('all');
  const [shown, setShown] = useState(PAGE);
  const tabs = TABS.filter(
    (t) => t.id === 'all' || t.id === 'skill' || entries.some((e) => e.kind === t.id),
  );
  const list = tab === 'all' ? entries : entries.filter((e) => e.kind === tab);

  return (
    <section aria-label="Timeline">
      <div
        role="tablist"
        aria-label="Show"
        className="bg-canvas/85 border-ink/10 sticky top-16 z-20 flex [scrollbar-width:none] overflow-x-auto border-b backdrop-blur-xl lg:top-0"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => {
              setTab(t.id);
              setShown(PAGE);
            }}
            className={cn(
              'hover:bg-ink/[0.05] relative shrink-0 grow px-4 py-4 text-[15px] whitespace-nowrap transition-colors',
              tab === t.id ? 'text-ink font-semibold' : 'text-ink-soft',
            )}
          >
            {t.label}
            {tab === t.id && (
              <span
                aria-hidden="true"
                className="bg-build absolute inset-x-1/2 bottom-0 h-1 w-14 -translate-x-1/2 rounded-full"
              />
            )}
          </button>
        ))}
      </div>
      <div role="tabpanel">
        {list.slice(0, shown).map((entry) => (
          <TimelinePost key={entry.id} entry={entry} />
        ))}
        {list.length === 0 &&
          (tab === 'skill' ? (
            <div className="px-4 py-10 text-center">
              <p className="text-[17px] font-bold">The AI skills library</p>
              <p className="text-ink-soft mx-auto mt-1 max-w-sm text-[15px]">
                Ready-made skills for Claude Code, Codex, Gemini and Cursor, sorted by the job.
              </p>
              <Link
                href="/skills"
                className="bg-ink text-canvas rounded-pill mt-4 inline-flex h-10 items-center px-5 text-[15px] font-bold"
              >
                Browse AI skills
              </Link>
            </div>
          ) : (
            <p className="text-ink-soft px-4 py-12 text-center">Nothing here yet.</p>
          ))}
        {list.length > shown && (
          <button
            type="button"
            onClick={() => setShown((n) => n + PAGE)}
            className="hover:bg-ink/[0.03] w-full px-4 py-5 text-[15px] font-medium transition-colors"
          >
            Show more ({list.length - shown})
          </button>
        )}
      </div>
    </section>
  );
}
