'use client';

import { Icon, cn, useSignedIn } from '@shimanto/ui';
import { useEffect, useSyncExternalStore } from 'react';
import { PUBLIC_API_URL } from '@/lib/public-env';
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
 * opened an email link gets the download button, and so does anyone signed in to their account
 * (same email, same person: the download route opens the library for them); anyone else gets the
 * email form. Arriving from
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
  const account = useSignedIn(`${PUBLIC_API_URL}/v1/customer/auth/session`);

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
          <p
            role="status"
            className="bg-build/15 mb-3 rounded-xl px-3.5 py-2.5 text-[14px] leading-snug font-medium"
          >
            You’re in. Your download is starting, and every free tool and skill here is now one
            click away.
          </p>
        )}
        <a
          href={href}
          className={cn(
            'bg-build text-night rounded-pill inline-flex h-10 items-center justify-center gap-2 px-5 text-[15px] font-bold transition-opacity hover:opacity-90',
            stacked && 'w-full',
          )}
        >
          <Icon name="download" className="size-[18px]" />
          {label}
        </a>
        <p className="text-ink-soft mt-2 text-[13px]">Free, unlocked on this browser.</p>
      </div>
    );
  }

  if (account && arrival !== 'need') {
    return (
      <div className={className}>
        <a
          href={href}
          className={cn(
            'bg-build text-night rounded-pill inline-flex h-10 items-center justify-center gap-2 px-5 text-[15px] font-bold transition-opacity hover:opacity-90',
            stacked && 'w-full',
          )}
        >
          <Icon name="download" className="size-[18px]" />
          {label}
        </a>
        <p className="text-ink-soft mt-2 text-[13px] leading-snug">
          Free with your account{account.email ? ` (${account.email})` : ''}. You’ll also get new
          skills and tools by email now and then.
        </p>
      </div>
    );
  }

  return (
    <div className={className}>
      {autoStart && arrival === 'need' && (
        <p
          role="status"
          className="bg-spark/15 mb-3 rounded-xl px-3.5 py-2.5 text-[14px] leading-snug font-medium"
        >
          Enter your email again and we’ll send a fresh link.
        </p>
      )}
      <SubscribeForm skill={skill} tool={tool} source={source} cta={cta} stacked={stacked} />
    </div>
  );
}
