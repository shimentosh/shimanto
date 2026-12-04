import type { ProductCommunityLink } from '@shimanto/types';
import { Icon, cn } from '@shimanto/ui';
import type { CSSProperties, ReactNode } from 'react';

/** Every owned product's invites as one list, each link once (products can share a group). */
export function ownedCommunity(
  products: Array<{ communityLinks?: ProductCommunityLink[] }>,
): ProductCommunityLink[] {
  const seen = new Set<string>();
  const links: ProductCommunityLink[] = [];
  for (const link of products.flatMap((p) => p.communityLinks ?? [])) {
    if (seen.has(link.url)) continue;
    seen.add(link.url);
    links.push(link);
  }
  return links;
}

type Platform = {
  name: string;
  /** Why to join this one, in a few words. */
  hook: string;
  color: string;
  mark: ReactNode;
};

/** Platform marks (paths after Simple Icons), each with its brand colour and a reason to join. */
const platforms: Record<'whatsapp' | 'telegram' | 'discord', Platform> = {
  whatsapp: {
    name: 'WhatsApp',
    hook: 'Ask anything, get help fast',
    color: '#25d366',
    mark: (
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    ),
  },
  telegram: {
    name: 'Telegram',
    hook: 'Updates and new drops first',
    color: '#26a5e4',
    mark: (
      <path
        transform="translate(0.6 -1.3) scale(0.0509)"
        d="M446.7 98.6l-67.6 318.8c-5.1 22.5-18.4 28.1-37.3 17.5l-103-75.9-49.7 47.8c-5.5 5.5-10.1 10.1-20.7 10.1l7.4-104.9 190.9-172.5c8.3-7.4-1.8-11.5-12.9-4.1L117.8 284 16.2 252.2c-22.1-6.9-22.5-22.1 4.6-32.7L418.2 66.4c18.4-6.9 34.5 4.1 28.5 32.2z"
      />
    ),
  },
  discord: {
    name: 'Discord',
    hook: 'Share your work, meet builders',
    color: '#5865f2',
    mark: (
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    ),
  },
};

/** Which platform an invite is on, from its host; null for anything else. */
function platformOf(url: string): Platform | null {
  let host: string;
  try {
    host = new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
  if (host === 'chat.whatsapp.com' || host === 'wa.me' || host.endsWith('whatsapp.com')) {
    return platforms.whatsapp;
  }
  if (host === 't.me' || host === 'telegram.me') return platforms.telegram;
  if (host === 'discord.gg' || host.endsWith('discord.com')) return platforms.discord;
  return null;
}

/** One card per invite: the platform's logo on its colour, why to join, and a Join pill. */
export function CommunityLinks({ links }: { links: ProductCommunityLink[] }) {
  return (
    <ul className="grid gap-2.5 sm:grid-cols-[repeat(auto-fit,minmax(210px,1fr))]">
      {links.map((link) => {
        const p = platformOf(link.url);
        const color = p?.color ?? 'currentColor';
        return (
          <li key={link.url}>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{ '--brand': color } as CSSProperties}
              className="group bg-ink/[0.03] ring-ink/10 hover:bg-ink/[0.05] relative flex h-full items-center gap-3 overflow-hidden rounded-2xl p-3 ring-1 transition-[transform,box-shadow,background-color] duration-300 hover:shadow-[0_0_0_1px_var(--brand),0_16px_36px_-18px_var(--brand)] motion-safe:hover:-translate-y-0.5"
            >
              {/* A soft glow of the platform's colour, brighter on hover. */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 -right-10 size-28 rounded-full opacity-20 blur-2xl transition-opacity duration-300 group-hover:opacity-40"
                style={{ background: color }}
              />
              <span
                aria-hidden="true"
                className="relative grid size-11 shrink-0 place-items-center rounded-xl text-white"
                style={{ background: p ? color : undefined }}
              >
                {p ? (
                  <svg viewBox="0 0 24 24" fill="currentColor" className="size-[55%]">
                    {p.mark}
                  </svg>
                ) : (
                  <Icon name="users" className="text-ink size-5" />
                )}
              </span>
              <span className="relative min-w-0 flex-1">
                <span className="block truncate font-semibold">{p?.name ?? link.label}</span>
                <span className="text-ink-soft block truncate text-[13px]">
                  {p?.hook ?? 'Join the conversation'}
                </span>
              </span>
              <span className="relative shrink-0 rounded-full bg-[var(--brand)] px-3 py-1.5 text-[13px] font-semibold text-white transition-transform duration-300 group-hover:scale-105">
                Join
              </span>
              <span className="sr-only">(opens {p?.name ?? link.label} in a new tab)</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The community (WhatsApp group, Telegram channel, Discord server…) of the products the customer
 * owns, as a card that invites them in. Renders nothing without links.
 */
export function CommunityPanel({
  links,
  title = 'Join the community',
  description = 'Help with setup, a first look at every update, and people building the same thing as you. It is free, and friends are welcome too.',
  className,
}: {
  links: ProductCommunityLink[];
  title?: string;
  description?: string;
  className?: string;
}) {
  if (!links.length) return null;
  return (
    <section
      aria-labelledby="community-title"
      className={cn(
        'bg-canvas/40 ring-ink/10 relative isolate min-w-0 overflow-hidden rounded-[20px] p-5 ring-1 md:p-6',
        className,
      )}
    >
      {/* Brand colours bleeding in softly from the corners. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-[0.14] blur-3xl">
        <span className="absolute -top-16 -left-10 size-56 rounded-full bg-[#25d366]" />
        <span className="absolute -top-20 left-1/2 size-56 rounded-full bg-[#26a5e4]" />
        <span className="absolute -right-10 -bottom-24 size-56 rounded-full bg-[#5865f2]" />
      </div>
      <div className="flex items-start gap-3">
        <span className="bg-ink/[0.06] grid size-9 shrink-0 place-items-center rounded-xl">
          <Icon name="users" className="text-ink-soft size-[18px]" />
        </span>
        <div className="min-w-0">
          <h2
            id="community-title"
            className="text-[17px] leading-tight font-semibold tracking-tight"
          >
            {title}
          </h2>
          <p className="text-ink-soft mt-1 max-w-[60ch] text-sm">{description}</p>
        </div>
      </div>
      <div className="mt-5">
        <CommunityLinks links={links} />
      </div>
    </section>
  );
}
