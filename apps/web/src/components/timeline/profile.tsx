import { Icon } from '@shimanto/ui';
import Link from 'next/link';
import { SocialIcon } from '@/components/page/social-icon';
import { countedProfiles, totalReach } from '@/components/page/social-reach';
import { home } from '@/content/home';
import { formatAudience } from '@/content/navigation';
import { site } from '@/lib/site';
import { Avatar, Verified } from './meta';

/**
 * The top of the home page, laid out like a profile on X: a cover (the site's halftone art
 * shows through it), the photo, name, bio and counts.
 */
export function ProfileHeader({
  counts,
}: {
  counts: Array<{ value: number; label: string; href: string }>;
}) {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  return (
    <header>
      <div aria-hidden="true" className="border-ink/10 h-36 border-b sm:h-48" />
      <div className="bg-canvas px-4 pb-4">
        <div className="flex items-end justify-between gap-3">
          <Avatar
            size={136}
            className="border-canvas -mt-[68px] size-[92px]! border-4 sm:size-[136px]!"
          />
          <div className="flex gap-2 pt-3">
            {email && (
              <a
                href={`mailto:${email}`}
                aria-label="Email Shimanto"
                className="border-ink/25 hover:bg-ink/5 grid size-10 place-items-center rounded-full border transition-colors"
              >
                <Icon name="mail" className="size-[18px]" />
              </a>
            )}
            <Link
              href="/collaborate"
              className="bg-ink text-canvas rounded-pill inline-flex h-10 items-center px-5 text-[15px] font-bold transition-opacity hover:opacity-90"
            >
              Let’s build
            </Link>
          </div>
        </div>
        <h1 className="mt-3 flex items-center gap-1.5 text-[22px] leading-tight font-extrabold tracking-[-0.02em]">
          {site.name}
          <Verified className="size-[22px]" />
        </h1>
        <p className="text-ink-soft text-[15px]">{site.tagline}</p>
        <p className="mt-3 text-[15px] leading-[1.5]">{site.description}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[15px]">
          <Link href="/social" className="group inline-flex items-center gap-2">
            <span className="flex -space-x-1.5">
              {countedProfiles.map((p) => (
                <SocialIcon
                  key={p.label}
                  platform={p.label}
                  className="ring-canvas size-6 rounded-full! ring-2"
                />
              ))}
            </span>
            <span>
              <b className="font-bold tabular-nums">{formatAudience(totalReach)}+</b>{' '}
              <span className="text-ink-soft group-hover:underline">followers</span>
            </span>
          </Link>
          <ul className="flex flex-wrap gap-1.5">
            {countedProfiles.map((p) =>
              p.href ? (
                <li key={p.label}>
                  <a
                    href={p.href}
                    target="_blank"
                    rel="me noopener"
                    aria-label={`${p.label}: ${formatAudience(p.audience ?? 0)} ${p.audienceLabel}`}
                    className="border-ink/15 hover:border-ink/40 hover:bg-ink/[0.04] rounded-pill inline-flex h-7 items-center gap-1.5 border pr-2.5 pl-1 text-[13px] transition-colors"
                  >
                    <SocialIcon platform={p.label} className="size-5 rounded-full!" />
                    <b className="font-semibold tabular-nums">{formatAudience(p.audience ?? 0)}</b>
                  </a>
                </li>
              ) : null,
            )}
          </ul>
        </div>
        <p className="text-ink-soft mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[15px]">
          <span className="inline-flex items-center gap-1.5">
            <Icon name="globe" className="size-4" />
            Online since {home.hero.journey.since}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Icon name="music" className="size-4" />
            35M views on my music
          </span>
          <Link href="/about" className="inline-flex items-center gap-1.5 hover:underline">
            <Icon name="user" className="size-4" />
            About me
          </Link>
          <Link
            href="/bio"
            className="text-ink decoration-build inline-flex items-center gap-1.5 font-medium underline decoration-2 underline-offset-2"
          >
            <Icon name="external" className="text-ink-soft size-4" />
            {site.domain}/bio
          </Link>
        </p>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
          {counts.map((c) => (
            <li key={c.label}>
              <Link href={c.href} className="hover:underline">
                <b className="font-bold">{c.value}</b>{' '}
                <span className="text-ink-soft">{c.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
