'use client';

import { Icon, type IconName, cn } from '@shimanto/ui';
import { useState } from 'react';
import { SubscribeForm } from '@/components/skills/subscribe-form';

const perks: Array<{ icon: IconName; title: string }> = [
  { icon: 'megaphone', title: 'AI news that matters' },
  { icon: 'spark', title: 'New tools and skills first' },
  { icon: 'target', title: 'Where the opportunities are' },
];

/**
 * The newsletter card: first what a reader gets (AI news, new tools, the opportunities in AI),
 * and the sign-up form only once they choose to join.
 */
export function FreeBox({
  className,
  id,
  source = 'home-newsletter',
}: {
  className?: string;
  id?: string;
  /** Where the sign-up came from, shown in Admin → Subscribers. */
  source?: string;
}) {
  const [open, setOpen] = useState(false);
  const titleId = id ? `${id}-title` : undefined;

  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className={cn(
        'border-ink/10 relative overflow-hidden rounded-2xl border p-4',
        'bg-[radial-gradient(120%_80%_at_100%_0%,color-mix(in_oklab,var(--color-build)_22%,transparent),transparent_60%)]',
        className,
      )}
    >
      <p className="text-build inline-flex items-center gap-1.5 text-[13px] font-bold tracking-wide uppercase">
        <Icon name="mail" className="size-4" />
        Free newsletter
      </p>
      <h2
        id={titleId}
        className="mt-1.5 text-[22px] leading-tight font-extrabold tracking-[-0.02em]"
      >
        Stay ahead of AI
      </h2>
      <ul className="mt-3 grid gap-2">
        {perks.map((p) => (
          <li key={p.title} className="flex items-center gap-2.5 text-[15px] font-semibold">
            <span className="bg-ink/[0.07] grid size-8 shrink-0 place-items-center rounded-full">
              <Icon name={p.icon} className="size-4" />
            </span>
            {p.title}
          </li>
        ))}
      </ul>
      {open ? (
        <SubscribeForm source={source} cta="Join free" stacked className="mt-4" />
      ) : (
        <>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="bg-ink text-canvas rounded-pill mt-4 inline-flex h-11 w-full items-center justify-center gap-2 text-[15px] font-bold transition-opacity hover:opacity-90"
          >
            Join free
            <Icon name="arrowRight" className="size-4" />
          </button>
          <p className="text-ink-soft mt-2 text-center text-[13px]">Free. Unsubscribe anytime.</p>
        </>
      )}
    </section>
  );
}
