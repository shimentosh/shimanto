'use client';

import { Icon, cn } from '@shimanto/ui';
import { useEffect, useSyncExternalStore } from 'react';
import { SKILL_UNLOCKED_COOKIE } from '@/lib/skill-access';
import { SubscribeForm } from './subscribe-form';

const noSubscribe = () => () => {};
const readUnlocked = () =>
  document.cookie.split('; ').some((c) => c === `${SKILL_UNLOCKED_COOKIE}=1`);
/** How they arrived: from the email link (`?ready=1`) or sent back for a fresh link. */
const readArrival = () => {
  const params = new URLSearchParams(window.location.search);
  if (params.get('ready') === '1') return 'ready';
  if (params.get('need') === 'email') return 'need';
  return '';
};

/**
 * The "get it" box for anything free behind an email (a skill, a tool). A browser that already
 * opened an email link gets the download button; anyone else gets the email form. Arriving from
 * the email (`?ready=1`) starts the download straight away, in the box marked `autoStart` only.
 * Reads the browser on render, so the page itself stays static.
 */
export function GatedDownload({
  skill,
  tool,
  source,
  href,
  label,
  cta,
  autoStart = false,
  stacked = false,
  className,
}: {
  skill?: string;
  tool?: string;
  /** Where the form sits, for Admin → Subscribers. */
  source: string;
  /** The site route that checks the cookie and hands out the download. */
  href: string;
  /** Download button text, e.g. "Download for Mac". */
  label: string;
  /** Email button text. */
  cta?: string;
  autoStart?: boolean;
  stacked?: boolean;
  className?: string;
}) {
  const open = useSyncExternalStore(noSubscribe, readUnlocked, () => false);
  const arrival = useSyncExternalStore(noSubscribe, readArrival, () => '');

  useEffect(() => {
    if (!autoStart || arrival !== 'ready' || !open) return;
    window.location.assign(href);
    // Keep the address clean, so a refresh or a shared link doesn't download again.
    window.history.replaceState(null, '', window.location.pathname + window.location.hash);
  }, [autoStart, arrival, open, href]);

  if (open) {
    return (
      <div className={className}>
        {autoStart && arrival === 'ready' && (
          <p role="status" className="bg-build/15 mb-4 rounded-2xl px-4 py-3 text-sm font-medium">
            You’re in. Your download is starting, and every free tool and skill here is now one
            click away.
          </p>
        )}
        <a
          href={href}
          className={cn(
            'group press-buy rounded-pill inline-flex items-center justify-center gap-2 px-6 py-3.5 font-semibold',
            stacked && 'w-full',
          )}
        >
          <Icon name="download" className="size-5" />
          {label}
        </a>
        <p className="text-ink-soft mt-3 text-sm">Free, unlocked on this browser.</p>
      </div>
    );
  }

  return (
    <div className={className}>
      {autoStart && arrival === 'need' && (
        <p role="status" className="bg-spark/15 mb-4 rounded-2xl px-4 py-3 text-sm font-medium">
          Enter your email again and we’ll send a fresh link.
        </p>
      )}
      <SubscribeForm skill={skill} tool={tool} source={source} cta={cta} stacked={stacked} />
    </div>
  );
}
