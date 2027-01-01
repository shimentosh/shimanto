import { Icon, type IconName, accentBg, cn } from '@shimanto/ui';
import Image from 'next/image';
import Link from 'next/link';
import { FeedBar, FeedButton, FeedHeading, IconTile } from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import { JsonLd } from '@/components/page/json-ld';
import { BreadcrumbSchema, textLink } from '@/components/page/feed-bits';
import { VentureLogo } from '@/components/page/venture-card';
import { Verified } from '@/components/timeline/meta';
import {
  aboutChapters,
  aboutQuotes,
  interests,
  signatureWin,
  toneFor,
  ventures,
} from '@/content/catalog';
import { home } from '@/content/home';
import { pageMetadata } from '@/lib/seo';
import { absoluteUrl, site } from '@/lib/site';
import photo from '../../../public/me/shimanto.png';

export const metadata = pageMetadata({
  title: 'About',
  description:
    'The story behind Shimanto: online since 2012, music and a 35M+ view song, seven ventures, and a systems approach to business, marketing, technology, AI and automation.',
  path: '/about',
});

/** One icon per chapter, in story order. */
const chapterIcon: IconName[] = ['bolt', 'music', 'rocket', 'gear', 'heart'];

/**
 * The About page, laid out like the home page's profile opened up: the cover, photo, name and
 * counts, then the story as a thread of chapters, two beliefs and the things I do for fun.
 */
export default function AboutPage() {
  const { journey } = home.hero;
  const facts = [
    {
      value: `${new Date().getFullYear() - journey.since}+`,
      label: 'years building online',
      note: `Since ${journey.since}, at ${journey.startedAtAge}`,
    },
    { value: String(ventures.length), label: 'ventures and builds', note: 'and counting' },
    {
      value: signatureWin.value,
      label: signatureWin.label,
      note: `on ${signatureWin.platform}`,
    },
    { value: '5', label: 'skills, one toolkit', note: 'Business, marketing, tech, AI, automation' },
  ];

  return (
    <FeedPage
      source="about-rail"
      bar={<FeedBar as="p" title={site.name} subtitle="Entrepreneur · Founder · Creator" />}
    >
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ProfilePage',
          mainEntity: {
            '@type': 'Person',
            name: site.name,
            url: absoluteUrl('/'),
            jobTitle: 'Founder',
            description: site.description,
          },
        }}
      />

      <BreadcrumbSchema items={[{ label: 'About', href: '/about' }]} />

      {/* The profile: a cover, the photo over its edge, the name, the pitch and the counts */}
      <header className="border-ink/10 border-b">
        <div
          aria-hidden="true"
          className={cn('relative h-32 overflow-hidden sm:h-40', accentBg.create)}
        >
          <div className="bg-on-world/10 absolute -top-16 -right-10 size-56 rounded-full" />
          <div className="bg-on-world/10 absolute -bottom-20 left-1/3 size-40 rounded-full" />
        </div>
        <div className="px-4 pb-4">
          <div className="flex items-end justify-between gap-3">
            <span className="border-canvas bg-create relative -mt-[52px] block size-[104px] shrink-0 overflow-hidden rounded-full border-4 sm:-mt-[64px] sm:size-[128px]">
              <Image
                src={photo}
                alt={`${site.name}, smiling with arms crossed`}
                priority
                sizes="128px"
                className="absolute inset-0 size-full object-cover object-top"
              />
            </span>
            <div className="flex flex-wrap justify-end gap-2 pt-3">
              <FeedButton href="/work" variant="outline">
                See my work
              </FeedButton>
              <FeedButton href="/collaborate">Build with me</FeedButton>
            </div>
          </div>
          <h1 className="mt-3 flex items-center gap-1.5 text-[24px] leading-tight font-extrabold tracking-[-0.02em]">
            {site.name}
            <Verified className="size-[22px]" />
          </h1>
          <p className="text-ink-soft text-[15px]">Entrepreneur. Founder. Creator.</p>
          <p className="mt-3 text-[15px] leading-[1.5]">{site.description}</p>
          <p className="text-ink-soft mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[15px]">
            <span className="inline-flex items-center gap-1.5">
              <Icon name="globe" className="size-4" />
              Online since {journey.since}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Icon name="music" className="size-4" />
              {signatureWin.value} {signatureWin.label}
            </span>
          </p>
          <h2 className="sr-only">In numbers</h2>
          <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
            {facts.map((fact) => (
              <div key={fact.label} title={fact.note} className="flex flex-row-reverse gap-1">
                <dt className="text-ink-soft">{fact.label}</dt>
                <dd className="font-bold">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      {/* The story, one chapter per row, joined by a thread line like a thread of posts */}
      <section aria-labelledby="story-title">
        <FeedHeading id="story-title">How I got here</FeedHeading>
        <ol className="border-ink/10 border-b">
          {aboutChapters.map((chapter, i) => (
            <li
              key={chapter.id}
              id={chapter.id}
              className="relative flex scroll-mt-32 gap-3 px-4 pt-3 lg:scroll-mt-16"
            >
              <div className="flex flex-col items-center">
                <IconTile icon={chapterIcon[i] ?? 'spark'} tone={toneFor(i)} />
                {i < aboutChapters.length - 1 && (
                  <span aria-hidden="true" className="bg-ink/15 mt-1 w-0.5 flex-1" />
                )}
              </div>
              <div className="min-w-0 flex-1 pb-4">
                <h3 className="text-[15px] leading-snug font-bold">
                  {chapter.title}{' '}
                  <span className="text-ink-soft font-normal">· Chapter {chapter.number}</span>
                </h3>
                <div className="mt-1 space-y-2.5 text-[15px] leading-[1.5]">
                  {chapter.body.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                {chapter.id === 'music' && (
                  <p className="mt-2.5 text-[15px]">
                    <Link href="/creative" className={textLink}>
                      Enter the creative archive
                    </Link>
                  </p>
                )}
                {chapter.id === 'building' && (
                  <>
                    <ul aria-label="Ventures" className="mt-3 flex flex-wrap gap-1.5">
                      {ventures.map((venture, v) => (
                        <li key={venture.slug}>
                          <Link
                            href={`/work/${venture.slug}`}
                            className="border-ink/15 hover:bg-ink/5 rounded-pill inline-flex items-center gap-2 border py-1 pr-3 pl-1 text-[13px] font-medium transition-colors"
                          >
                            <VentureLogo
                              venture={venture}
                              tone={toneFor(v)}
                              size={22}
                              className="rounded-full text-[10px]"
                            />
                            {venture.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-2.5 text-[15px]">
                      <Link href="/work" className={textLink}>
                        See the builds
                      </Link>
                    </p>
                  </>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Beliefs, as two quoted posts */}
      <section aria-labelledby="beliefs-title">
        <FeedHeading id="beliefs-title">Two lines I keep coming back to</FeedHeading>
        <ul>
          {aboutQuotes.map((quote) => (
            <li key={quote} className="border-ink/10 border-b px-4 py-4">
              <blockquote className="border-build border-l-4 pl-4">
                <p className="text-[19px] leading-snug font-bold tracking-[-0.01em] text-balance">
                  “{quote}”
                </p>
              </blockquote>
            </li>
          ))}
        </ul>
      </section>

      {/* Interests */}
      <section aria-labelledby="interests-title">
        <FeedHeading
          id="interests-title"
          action={
            <Link href="/personal" className="decoration-build underline underline-offset-4">
              The personal side
            </Link>
          }
        >
          Things I can’t stop doing
        </FeedHeading>
        <ul className="border-ink/10 flex flex-wrap gap-1.5 border-b px-4 py-4">
          {interests.map((interest) => (
            <li
              key={interest.name}
              className="border-ink/15 rounded-pill inline-flex items-center gap-2 border py-1 pr-3 pl-2.5 text-[14px]"
            >
              <span
                aria-hidden="true"
                className={cn('size-2.5 rounded-full', accentBg[interest.tone])}
              />
              {interest.name}
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-6">
        <p className="min-w-0 flex-1 basis-64 text-[15px]">
          <span className="block font-bold">Got something to build?</span>
          <span className="text-ink-soft">Tell me what you’re working on.</span>
        </p>
        <FeedButton href="/collaborate">Build with me</FeedButton>
      </div>
    </FeedPage>
  );
}
