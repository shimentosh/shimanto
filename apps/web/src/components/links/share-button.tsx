'use client';

import { Icon } from '@shimanto/ui';
import { useState } from 'react';

/** Shares the links page with the phone's share sheet; copies the link where there is none. */
export function ShareButton({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // Closing the share sheet throws: nothing to do.
        return;
      }
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button
      type="button"
      onClick={share}
      className="grid h-10 min-w-10 place-items-center rounded-full bg-white/[0.06] px-3 text-sm font-medium ring-1 ring-white/10 backdrop-blur-xl transition-colors hover:bg-white/[0.12]"
    >
      {copied ? (
        <span aria-live="polite">Copied</span>
      ) : (
        <>
          <Icon name="send" className="size-4" />
          <span className="sr-only">Share this page</span>
        </>
      )}
    </button>
  );
}
