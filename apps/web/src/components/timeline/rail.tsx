'use client';

import { Icon, openCommandPalette } from '@shimanto/ui';

/** The search pill at the top of the right rail: opens the site-wide command palette. */
export function RailSearch() {
  return (
    <button
      type="button"
      onClick={() => openCommandPalette()}
      className="bg-ink/[0.06] text-ink-soft hover:bg-ink/[0.09] rounded-pill flex h-11 w-full items-center gap-3 px-4 text-left text-[15px] transition-colors"
    >
      <Icon name="search" className="size-[18px]" />
      Search the site
      <kbd className="border-ink/15 ml-auto rounded border px-1.5 font-mono text-xs">⌘K</kbd>
    </button>
  );
}
