'use client';

import { Icon } from '@shimanto/ui';
import { useState } from 'react';

/** Shares a link with the phone's share sheet, or copies it on a computer. */
export function ShareButton({ href, title }: { href: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = new URL(href, window.location.origin).toString();
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      await navigator.share({ url, title }).catch(() => {});
      return;
    }
    await navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  return (
    <button
      type="button"
      onClick={share}
      className="hover:text-build hover:bg-build/10 rounded-pill -m-2 inline-flex items-center gap-1.5 p-2 text-sm transition-colors"
    >
      <Icon name={copied ? 'check' : 'send'} className="size-[18px]" />
      <span aria-live="polite">{copied ? 'Link copied' : 'Share'}</span>
    </button>
  );
}
