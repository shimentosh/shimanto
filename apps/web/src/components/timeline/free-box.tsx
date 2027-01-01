'use client';

import { Icon, type IconName, cn } from '@shimanto/ui';
import { useState } from 'react';
import { SubscribeForm } from '@/components/skills/subscribe-form';

const perks: Array<{ icon: IconName; title: string; body: string }> = [
  {
    icon: 'megaphone',
    title: 'AI news that matters',
    body: 'What changed in AI, explained in plain words.',
  },
  {
    icon: 'spark',
    title: 'New tools and AI skills first',
    body: 'The day I ship them, free to use.',
  },
  {
    icon: 'target',
    title: 'Where the opportunities are',
    body: 'How people build businesses and careers with AI.',
  },
];

/**
 * The newsletter card: first what a reader gets (AI news, new tools, the opportunities in AI),
 * and the sign-up form only once they choose to join.
 */
export function FreeBox({ className, id }: { className?: string; id?: string }) {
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
      <ul className="mt-3 grid gap-3">
        {perks.map((p) => (
          <li key={p.title} className="flex gap-3">
            <span className="bg-ink/[0.07] grid size-9 shrink-0 place-items-center rounded-full">
              <Icon name={p.icon} className="size-[18px]" />
            </span>
            <span className="min-w-0">
              <span className="block text-[15px] leading-snug font-bold">{p.title}</span>
              <span className="text-ink-soft block text-[14px] leading-snug">{p.body}</span>
            </span>
          </li>
        ))}
      </ul>
      {open ? (
        <SubscribeForm source="home-newsletter" cta="Join free" stacked className="mt-4" />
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
          <p className="text-ink-soft mt-2 text-center text-[13px]">
            Comes with every free tool and AI skill. Unsubscribe anytime.
          </p>
        </>
      )}
    </section>
  );
}
