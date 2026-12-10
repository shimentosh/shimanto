import { Icon } from '@shimanto/ui';
import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { ShareButton } from '@/components/links/share-button';
import { PlatformMark, SocialIcon, platformColor } from '@/components/page/social-icon';
import { home } from '@/content/home';
import { community, formatAudience, socialProfiles } from '@/content/navigation';
import { pageMetadata } from '@/lib/seo';
import { absoluteUrl, site } from '@/lib/site';
import photo from '../../../public/me/shimanto.png';

export const metadata = pageMetadata({
  title: 'Links',
  description:
    'Every place to find Shimanto: the Journey with Shimanto community on WhatsApp, Telegram and Discord, plus YouTube, Instagram, Facebook and TikTok.',
  path: '/links',
});

/** The pages worth a tap from a bio, most wanted first. */
const shortcuts = [
  {
    href: '/content-os',
    label: 'Content OS',
    note: 'The content system I run my pages with',
    icon: 'layers',
    featured: true,
  },
  {
    href: '/tools',
    label: 'Free tools',
    note: 'Small tools for creators, free to use',
    icon: 'wrench',
  },
  { href: '/blog', label: 'Blog', note: 'What I learn while building', icon: 'pen' },
  {
    href: '/collaborate',
    label: "Let's build together",
    note: 'Got a business or idea? Talk to me',
    icon: 'chat',
  },
  { href: '/', label: 'shimanto.xyz', note: 'Work, products and the whole story', icon: 'globe' },
] as const;

/**
 * The bio link page: one tap from any profile to everything else. Standalone (no site header or
 * footer, see site-chrome.tsx), always dark, built for a phone held in one hand.
 */
export default function LinksPage() {
  const profiles = socialProfiles.filter((p) => p.href);
  const total = profiles.reduce((sum, p) => sum + (p.audience ?? 0), 0);
  const [featured, ...rest] = shortcuts;

  return (
    <main
      id="main"
      data-standalone
      className="cos-dark relative isolate min-h-dvh overflow-hidden px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(2.5rem,env(safe-area-inset-bottom))]"
    >
      {/* Slow drifting aurora in the community colours, a fine grid over it. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div
          className="links-blob absolute -top-32 -left-24 size-[26rem] rounded-full opacity-35 blur-[90px]"
          style={{ background: platformColor.Discord }}
        />
        <div
          className="links-blob absolute top-40 -right-32 size-[24rem] rounded-full opacity-25 blur-[90px] [animation-delay:-6s]"
          style={{ background: platformColor.WhatsApp }}
        />
        <div
          className="links-blob absolute top-[52rem] -left-24 size-[22rem] rounded-full opacity-20 blur-[90px] [animation-delay:-12s]"
          style={{ background: platformColor.Instagram }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.035)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.035)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)] bg-[size:28px_28px]" />
      </div>

      <div className="mx-auto w-full max-w-[30rem]">
        {/* Top bar */}
        <div className="flex items-center justify-between py-2">
          <Link
            href="/"
            className="font-[family-name:var(--font-unbounded)] text-sm tracking-tight text-white/80 hover:text-white"
          >
            {site.domain}
          </Link>
          <ShareButton url={absoluteUrl('/links')} title={`${site.name} — links`} />
        </div>

        {/* Profile */}
        <header className="links-rise mt-6 flex flex-col items-center text-center">
          <div className="relative size-32">
            <div
              aria-hidden="true"
              className="motif-spin absolute -inset-[3px] rounded-full bg-[conic-gradient(from_0deg,#5865f2,#25d366,#26a5e4,#d62976,#feda75,#5865f2)]"
            />
            <div className="absolute inset-0 overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_30%,#3a3f2f,#151712)] ring-4 ring-[#0e0f0c]">
              <Image
                src={photo}
                alt={site.name}
                priority
                sizes="128px"
                className="absolute top-[6%] left-1/2 w-[150%] max-w-none -translate-x-1/2"
              />
            </div>
            <span
              aria-hidden="true"
              className="absolute right-1.5 bottom-1.5 size-5 rounded-full bg-[#25d366] ring-4 ring-[#0e0f0c]"
            >
              <span className="absolute inset-0 animate-ping rounded-full bg-[#25d366] opacity-60" />
            </span>
          </div>

          <h1 className="mt-5 flex items-center gap-2 text-3xl font-semibold tracking-[-0.04em]">
            {site.name}
            <svg viewBox="0 0 24 24" className="size-6 text-[#26a5e4]" aria-label="Verified">
              <path
                fill="currentColor"
                d="M12 1.5l2.6 2 3.3-.2 1 3.1 2.7 1.9-1 3.2 1 3.2-2.7 1.9-1 3.1-3.3-.2-2.6 2-2.6-2-3.3.2-1-3.1L1.4 14.7l1-3.2-1-3.2 2.7-1.9 1-3.1 3.3.2z"
              />
              <path
                d="M8 12.3l2.7 2.7L16.2 9.5"
                fill="none"
                stroke="#0e0f0c"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </h1>
          <p className="text-ink-soft mt-1.5 text-[15px]">{site.tagline}</p>

          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-3.5 py-1.5 text-sm ring-1 ring-white/10">
            <span className="flex -space-x-1.5">
              {profiles.map((p) => (
                <SocialIcon
                  key={p.label}
                  platform={p.label}
                  className="size-5 rounded-full ring-2 ring-[#1a1c17]"
                />
              ))}
            </span>
            <span>
              <strong className="font-semibold">{formatAudience(total)}+</strong>{' '}
              <span className="text-ink-soft">follow the journey</span>
            </span>
          </p>

          {/* Quick icon row */}
          <ul className="mt-5 flex gap-2.5">
            {profiles.map((p) => (
              <li key={p.label}>
                <a
                  href={p.href!}
                  target="_blank"
                  rel="me noopener"
                  style={{ '--brand': platformColor[p.label] } as CSSProperties}
                  className="grid size-12 place-items-center rounded-2xl bg-white/[0.06] ring-1 ring-white/10 transition-[transform,background-color,box-shadow] duration-300 hover:bg-[var(--brand)] hover:shadow-[0_12px_30px_-10px_var(--brand)] active:scale-95 motion-safe:hover:-translate-y-0.5"
                >
                  <PlatformMark platform={p.label} className="size-5" />
                  <span className="sr-only">{p.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </header>

        {/* Community */}
        <section
          aria-labelledby="community-title"
          className="links-rise relative mt-9 overflow-hidden rounded-[28px] p-[1px] [animation-delay:80ms]"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(135deg,#25d366,#26a5e4_45%,#5865f2)] opacity-70"
          />
          <div className="relative rounded-[27px] bg-[#12140f]/95 p-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-10 size-44 rounded-full bg-[#5865f2] opacity-30 blur-3xl"
            />
            <div className="relative">
              <p className="flex items-center gap-2 text-xs font-medium tracking-[0.14em] text-[#25d366] uppercase">
                <span className="relative flex size-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-current opacity-70" />
                  <span className="relative size-2 rounded-full bg-current" />
                </span>
                Community · free to join
              </p>
              <h2
                id="community-title"
                className="mt-2.5 text-2xl font-semibold tracking-[-0.035em]"
              >
                {community.name}
              </h2>
              <p className="text-ink-soft mt-1">{community.tagline}</p>

              <ul className="mt-5 grid gap-2">
                {community.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener"
                      style={{ '--brand': platformColor[link.label] } as CSSProperties}
                      className="group flex items-center gap-3 rounded-2xl bg-white/[0.05] p-2.5 pr-3 ring-1 ring-white/10 transition-[transform,box-shadow,background-color] duration-300 hover:bg-white/[0.08] hover:shadow-[0_16px_36px_-18px_var(--brand)] hover:ring-[var(--brand)] active:scale-[0.98]"
                    >
                      <SocialIcon platform={link.label} className="size-12 rounded-[14px]" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium">{link.label}</span>
                        <span className="text-ink-soft block truncate text-sm">
                          {link.kind} · {link.handle}
                        </span>
                      </span>
                      <span className="shrink-0 rounded-full bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_var(--brand)] transition-transform duration-300 group-hover:scale-105">
                        Join
                      </span>
                      <span className="sr-only">(opens {link.label} in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Follow */}
        <section aria-labelledby="follow-title" className="links-rise mt-8 [animation-delay:160ms]">
          <h2
            id="follow-title"
            className="text-ink-soft px-1 text-xs font-medium tracking-[0.14em] uppercase"
          >
            Follow along
          </h2>
          <ul className="mt-3 grid grid-cols-2 gap-2.5">
            {profiles.map((p) => (
              <li key={p.label}>
                <a
                  href={p.href!}
                  target="_blank"
                  rel="me noopener"
                  style={{ '--brand': platformColor[p.label] } as CSSProperties}
                  className="group relative flex h-full flex-col overflow-hidden rounded-[22px] bg-white/[0.04] p-4 ring-1 ring-white/10 transition-[transform,box-shadow] duration-300 hover:shadow-[0_18px_40px_-20px_var(--brand)] hover:ring-[var(--brand)] active:scale-[0.97]"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -top-10 -right-10 size-28 rounded-full bg-[var(--brand)] opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-40"
                  />
                  <span className="relative flex items-start justify-between">
                    <SocialIcon platform={p.label} className="size-11 rounded-[13px]" />
                    <Icon
                      name="external"
                      className="size-4 text-white/40 transition-colors group-hover:text-white"
                    />
                  </span>
                  <span className="relative mt-4 block text-2xl font-semibold tracking-[-0.04em]">
                    {p.audience ? formatAudience(p.audience) : p.label}
                  </span>
                  <span className="text-ink-soft relative block text-sm">
                    {p.audience ? `${p.audienceLabel} on ${p.label}` : p.handle}
                  </span>
                  <span className="relative mt-2 block truncate text-xs text-white/45">
                    {p.handle}
                  </span>
                  <span className="sr-only">(follow on {p.label}, opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* Shortcuts */}
        <section
          aria-labelledby="explore-title"
          className="links-rise mt-8 [animation-delay:240ms]"
        >
          <h2
            id="explore-title"
            className="text-ink-soft px-1 text-xs font-medium tracking-[0.14em] uppercase"
          >
            Explore
          </h2>

          <Link
            href={featured.href}
            className="group relative mt-3 flex items-center gap-4 overflow-hidden rounded-[22px] bg-[linear-gradient(120deg,#f3efe4,#d9e8a6)] p-4 text-[#0e0f0c] transition-transform duration-300 active:scale-[0.98] motion-safe:hover:-translate-y-0.5"
          >
            <span
              aria-hidden="true"
              className="links-sheen absolute inset-y-0 -left-1/2 w-1/3 skew-x-[-20deg] bg-white/50 blur-md"
            />
            <span className="relative grid size-12 shrink-0 place-items-center rounded-[14px] bg-[#0e0f0c] text-[#d9e8a6]">
              <Icon name={featured.icon} className="size-5" />
            </span>
            <span className="relative min-w-0 flex-1">
              <span className="flex items-center gap-2 font-semibold">
                {featured.label}
                <span className="rounded-full bg-[#0e0f0c] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#d9e8a6] uppercase">
                  New
                </span>
              </span>
              <span className="block truncate text-sm text-[#0e0f0c]/65">{featured.note}</span>
            </span>
            <span className="relative grid size-9 shrink-0 place-items-center rounded-full bg-[#0e0f0c] text-[#f3efe4] transition-transform duration-300 group-hover:translate-x-0.5">
              →
            </span>
          </Link>

          <ul className="mt-2.5 grid gap-2.5">
            {rest.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="group flex items-center gap-4 rounded-[22px] bg-white/[0.04] p-3.5 ring-1 ring-white/10 transition-[transform,background-color] duration-300 hover:bg-white/[0.08] active:scale-[0.98]"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-[13px] bg-white/[0.07] ring-1 ring-white/10">
                    <Icon name={item.icon} className="size-[18px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{item.label}</span>
                    <span className="text-ink-soft block truncate text-sm">{item.note}</span>
                  </span>
                  <span className="text-white/40 transition-[color,transform] duration-300 group-hover:translate-x-0.5 group-hover:text-white">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <footer className="mt-12 text-center text-xs text-white/35">
          <p>
            © {new Date().getFullYear()} {site.name} · Online since {home.hero.journey.since}
          </p>
        </footer>
      </div>
    </main>
  );
}
