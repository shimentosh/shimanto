'use client';

import { Icon } from '@shimanto/ui';
import { useEffect, useSyncExternalStore } from 'react';
import { SKILL_UNLOCKED_COOKIE, skillDownloadHref } from '@/lib/skill-access';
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
 * The "get it" box on a skill's page. A browser that already opened an email link gets the
 * Download button; anyone else gets the email form. Arriving from the email (`?ready=1`) starts
 * the download straight away. Reads the browser on render, so the page itself stays static.
 */
export function SkillGet({ slug, hasFile }: { slug: string; hasFile: boolean }) {
  const open = useSyncExternalStore(noSubscribe, readUnlocked, () => false);
  const arrival = useSyncExternalStore(noSubscribe, readArrival, () => '');

  useEffect(() => {
    if (arrival !== 'ready' || !open) return;
    window.location.assign(skillDownloadHref(slug));
    // Keep the address clean, so a refresh or a shared link doesn't download again.
    window.history.replaceState(null, '', window.location.pathname + window.location.hash);
  }, [arrival, open, slug]);

  const file = hasFile ? 'the zip' : 'SKILL.md';

  if (open) {
    return (
      <div>
        {arrival === 'ready' && (
          <p role="status" className="bg-build/15 mb-4 rounded-2xl px-4 py-3 text-sm font-medium">
            You’re in. Your download is starting, and every skill here is now one click away.
          </p>
        )}
        <a
          href={skillDownloadHref(slug)}
          className="group press-buy rounded-pill inline-flex w-full items-center justify-center gap-2 px-6 py-3.5 font-semibold"
        >
          <Icon name="download" className="size-5" />
          Download {file}
        </a>
        <p className="text-ink-soft mt-3 text-sm">Free, unlocked on this browser.</p>
      </div>
    );
  }

  return (
    <div>
      {arrival === 'need' && (
        <p role="status" className="bg-spark/15 mb-4 rounded-2xl px-4 py-3 text-sm font-medium">
          Enter your email again and we’ll send a fresh link.
        </p>
      )}
      <SubscribeForm skill={slug} source={`skill:${slug}`} stacked />
    </div>
  );
}
