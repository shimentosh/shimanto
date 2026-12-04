import type { CSSProperties } from 'react';
import { SocialIcon, platformColor } from '@/components/page/social-icon';
import { community } from '@/content/navigation';

/**
 * "Join the community" card: Journey with Shimanto on WhatsApp, Telegram and Discord, open to anyone.
 * On the home page, /social and at the end of every post.
 */
export function CommunityJoin({
  className,
  titleId = 'community-title',
}: {
  className?: string;
  titleId?: string;
}) {
  return (
    <aside
      aria-labelledby={titleId}
      className={`border-ink/10 bg-paper rounded-card relative overflow-hidden border p-6 md:p-8 ${className ?? ''}`}
    >
      {/* One soft glow per platform colour. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-16 size-60 rounded-full opacity-20 blur-3xl"
        style={{ background: platformColor.Discord }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-20 size-60 rounded-full opacity-15 blur-3xl"
        style={{ background: platformColor.Telegram }}
      />
      <div className="relative">
        <div>
          <p className="text-ink-soft text-sm font-medium">Community · free to join</p>
          <h2
            id={titleId}
            className="mt-2 text-2xl leading-tight font-medium tracking-[-0.03em] md:text-3xl"
          >
            Join {community.name}.
          </h2>
          <p className="text-ink-soft mt-2">{community.tagline}</p>
        </div>
        <ul className="mt-6 grid gap-2 sm:grid-cols-3">
          {community.links.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                rel="noopener"
                target="_blank"
                style={{ '--brand': platformColor[link.label] } as CSSProperties}
                className="group border-ink/10 flex items-center gap-3 rounded-2xl border p-2.5 pr-3 transition-[transform,border-color,box-shadow] duration-300 hover:border-[var(--brand)] hover:shadow-[0_14px_32px_-18px_var(--brand)] motion-safe:hover:-translate-y-0.5"
              >
                <SocialIcon platform={link.label} className="size-11" />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{link.label}</span>
                  <span className="text-ink-soft block truncate text-sm">{link.kind}</span>
                </span>
                <span className="bg-ink/[0.06] shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition-colors duration-300 group-hover:bg-[var(--brand)] group-hover:text-white">
                  Join
                </span>
                <span className="sr-only">(opens {link.label} in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
