import { Icon } from '@shimanto/ui';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { FeedBar, FeedHeading, FeedIntro, FeedPicture } from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import { BreadcrumbSchema, textLink } from '@/components/page/feed-bits';
import { SocialIcon } from '@/components/page/social-icon';
import { musicChannel, youtubeChannel } from '@/content/catalog';
import { community, formatAudience, socialProfiles } from '@/content/navigation';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Social Universe',
  description:
    'Where to find Shimanto online: YouTube, Instagram, Facebook and TikTok, plus the Journey with Shimanto community on WhatsApp, Telegram and Discord.',
  path: '/social',
});

/** A row that opens another site in a new tab; `rel` is kept as given (profiles use rel="me"). */
function OutRow({
  href,
  rel = 'noopener',
  lead,
  title,
  meta,
  aside,
  children,
}: {
  href: string;
  rel?: string;
  lead: ReactNode;
  title: ReactNode;
  meta?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <article className="border-ink/10 hover:bg-ink/[0.02] relative flex gap-3 border-b px-4 py-3 transition-colors">
      {lead}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[15px] leading-snug font-bold">
              <a
                href={href}
                rel={rel}
                target="_blank"
                className="after:absolute after:inset-0 hover:underline"
              >
                {title}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </h3>
            {meta && <p className="text-ink-soft truncate text-[14px]">{meta}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-2 text-[14px]">
            {aside}
            <Icon name="external" className="text-ink-soft size-4" />
          </div>
        </div>
        {children}
      </div>
    </article>
  );
}

export default function SocialPage() {
  const profiles = socialProfiles.filter((p) => p.href);
  return (
    <FeedPage
      source="social-rail"
      bar={<FeedBar title="Social Universe" subtitle={profiles.map((p) => p.label).join(' · ')} />}
    >
      <BreadcrumbSchema items={[{ label: 'Social Universe', href: '/social' }]} />
      <FeedIntro>
        <p className="font-bold">Distributed everywhere. Owned here.</p>
        <p className="text-ink-soft">
          Social media is where ideas travel. This site is where they live. Follow along wherever
          you already are.
        </p>
      </FeedIntro>

      <section aria-labelledby="platforms-title">
        <FeedHeading id="platforms-title">Pick your feed</FeedHeading>
        <ul>
          {profiles.map((profile) => (
            <li key={profile.label}>
              <OutRow
                href={profile.href!}
                rel="me noopener"
                lead={<SocialIcon platform={profile.label} className="size-10" />}
                title={profile.label}
                meta={profile.handle}
                aside={
                  profile.audience && (
                    <span>
                      <b className="font-bold">{formatAudience(profile.audience)}</b>{' '}
                      <span className="text-ink-soft">{profile.audienceLabel}</span>
                    </span>
                  )
                }
              />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="community-title">
        <FeedHeading id="community-title">Join {community.name}</FeedHeading>
        <p className="text-ink-soft border-ink/10 border-b px-4 py-3 text-[15px]">
          Community · free to join. {community.tagline}
        </p>
        <ul>
          {community.links.map((link) => (
            <li key={link.label}>
              <OutRow
                href={link.href}
                lead={<SocialIcon platform={link.label} className="size-10" />}
                title={link.label}
                meta={`${link.kind} · ${link.handle}`}
                aside={<span className="font-semibold">Join</span>}
              />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="channels-title">
        <FeedHeading id="channels-title">Where the music lives</FeedHeading>
        <OutRow
          href={musicChannel.url}
          lead={<SocialIcon platform="YouTube" className="size-10" />}
          title={musicChannel.name}
          meta={`Now · ${musicChannel.handle}`}
        >
          <p className="mt-1 text-[15px]">{musicChannel.videos.length} music videos and counting</p>
          <FeedPicture src={`/music/${musicChannel.videos[0].id}.jpg`} />
        </OutRow>
        <article className="border-ink/10 hover:bg-ink/[0.02] relative flex gap-3 border-b px-4 py-3 transition-colors">
          <Image
            src={youtubeChannel.avatar}
            alt=""
            width={40}
            height={40}
            className="size-10 shrink-0 rounded-full"
          />
          <div className="min-w-0 flex-1">
            <h3 className="text-[15px] leading-snug font-bold">
              <Link
                href="/work/mentosuncle"
                className="after:absolute after:inset-0 hover:underline"
              >
                {youtubeChannel.name}
              </Link>
            </h3>
            <p className="text-ink-soft text-[14px]">Before · {youtubeChannel.years}</p>
            <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-[15px]">
              {youtubeChannel.stats.map((stat) => (
                <li key={stat.label}>
                  <b className="font-bold">{stat.value}</b>{' '}
                  <span className="text-ink-soft">{stat.label}</span>
                </li>
              ))}
            </ul>
            <p className="mt-1.5 text-[15px] font-semibold">Read the story →</p>
          </div>
        </article>
      </section>

      <p className="px-4 py-5 text-[15px]">
        <Link href="/creative" className={textLink}>
          Watch the music in the creative archive
        </Link>
      </p>
    </FeedPage>
  );
}
