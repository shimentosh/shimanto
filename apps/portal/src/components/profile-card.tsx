'use client';

import type { CustomerMe } from '@shimanto/types';
import { Icon, type IconName } from '@shimanto/ui';
import Link from 'next/link';

/** "Joined October 2026". */
const joined = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

/**
 * The top of the dashboard, laid out like a profile: a cover band, the initials, name, email,
 * when they joined, their counts and the shortcuts they use most.
 */
export function ProfileCard({
  me,
  stats,
  shortcuts,
}: {
  me: CustomerMe;
  stats: Array<{ value: number; label: string; href: string }>;
  shortcuts: Array<{ label: string; href: string; icon: IconName; external?: boolean }>;
}) {
  const initials = (me.name || me.email)
    .split(/[\s@.]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]!.toUpperCase())
    .join('');

  return (
    <section
      aria-label="Your profile"
      className="border-ink/10 -mx-1 mb-8 overflow-hidden rounded-[20px] border sm:mx-0"
    >
      <div
        aria-hidden="true"
        className="h-24 bg-[radial-gradient(circle_at_20%_20%,color-mix(in_oklab,var(--color-build)_70%,transparent),transparent_60%),radial-gradient(circle_at_85%_30%,color-mix(in_oklab,var(--color-idea)_60%,transparent),transparent_55%)] sm:h-32"
      />
      <div className="px-4 pb-4 sm:px-6 sm:pb-5">
        <div className="flex items-end justify-between gap-3">
          <span
            aria-hidden="true"
            className="bg-idea text-on-world border-paper -mt-10 grid size-20 place-items-center rounded-full border-4 text-2xl font-bold sm:-mt-12 sm:size-24 sm:text-3xl"
          >
            {initials}
          </span>
          <Link
            href="/account"
            className="border-ink/25 hover:bg-ink/5 rounded-pill inline-flex h-9 items-center px-4 text-sm font-bold transition-colors"
          >
            Edit profile
          </Link>
        </div>
        <h1 className="mt-3 text-[22px] leading-tight font-extrabold tracking-[-0.02em]">
          {me.name || 'Your account'}
        </h1>
        <p className="text-ink-soft truncate text-[15px]">{me.email}</p>
        <p className="text-ink-soft mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[15px]">
          <span className="inline-flex items-center gap-1.5">
            <Icon name="calendar" className="size-4" />
            Joined {joined(me.createdAt)}
          </span>
          {me.emailVerified && (
            <span className="inline-flex items-center gap-1.5">
              <Icon name="check" className="size-4" />
              Email verified
            </span>
          )}
          {me.github.login && (
            <span className="inline-flex items-center gap-1.5">
              <Icon name="github" className="size-4" />
              {me.github.login}
            </span>
          )}
        </p>
        {stats.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
            {stats.map((s) => (
              <li key={s.label}>
                <Link href={s.href} className="hover:underline">
                  <b className="font-bold">{s.value}</b>{' '}
                  <span className="text-ink-soft">{s.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      <nav
        aria-label="Shortcuts"
        className="border-ink/10 flex [scrollbar-width:none] gap-2 overflow-x-auto border-t px-4 py-3 sm:px-6"
      >
        {shortcuts.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            {...(s.external && { target: '_blank', rel: 'noopener noreferrer' })}
            className="bg-ink/[0.05] hover:bg-ink/[0.09] rounded-pill inline-flex h-9 shrink-0 items-center gap-2 px-3.5 text-sm font-medium transition-colors"
          >
            <Icon name={s.icon} className="size-4" />
            {s.label}
          </Link>
        ))}
      </nav>
    </section>
  );
}
