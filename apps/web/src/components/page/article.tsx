import { type Accent, Icon, accentBg, cn } from '@shimanto/ui';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ReadingProgress } from '@/components/blog/reading-progress';
import { ShareLinks } from '@/components/blog/share-links';
import { FeedBar, FeedButton, FeedRow, IconTile } from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import { Avatar, Verified } from '@/components/timeline/meta';
import { ShareButton } from '@/components/timeline/share-button';
import type { Block, Entry } from '@/content/catalog';
import { iconFor, worldFor } from '@/lib/blog';
import { absoluteUrl, site } from '@/lib/site';
import authorPhoto from '../../../public/me/shimanto.png';
import type { Crumb } from './breadcrumbs';
import { InlineText, plainText } from './inline-text';
import { JsonLd } from './json-ld';

const WORDS_PER_MINUTE = 230;

/** Plain text of a body, for reading time and search. */
export function blocksToText(blocks: Block[]): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case 'list':
          return b.items.map(plainText).join(' ');
        case 'code':
          return b.code;
        case 'callout':
          return `${b.title ?? ''} ${plainText(b.text)}`;
        default:
          return plainText(b.text);
      }
    })
    .join(' ');
}

export function readingMinutes(blocks: Block[]): number {
  const words = blocksToText(blocks).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en', {
    year: 'numeric',
    month: 'long',
    day: iso.length > 7 ? 'numeric' : undefined,
    timeZone: 'UTC',
  }).format(new Date(iso));
}

const borderTone: Record<Accent, string> = {
  build: 'border-build',
  create: 'border-create',
  signal: 'border-signal',
  idea: 'border-idea',
  spark: 'border-spark',
};

/**
 * Renders the block body at a readable size for the feed column: plain section heads, small
 * accented bullets, quotes and callouts with a coloured edge.
 */
export function ArticleBody({ blocks, tone = 'build' }: { blocks: Block[]; tone?: Accent }) {
  return (
    <div className="space-y-5 text-[17px] leading-[1.65] break-words">
      {blocks.map((block, i) => {
        switch (block.type) {
          case 'h2':
            return (
              <h2
                key={i}
                id={block.id}
                className="scroll-mt-32 pt-4 text-[22px] leading-tight font-extrabold tracking-[-0.01em]"
              >
                {block.text}
              </h2>
            );
          case 'h3':
            return (
              <h3
                key={i}
                id={block.id}
                className="scroll-mt-32 pt-1 text-[18px] leading-snug font-bold"
              >
                {block.text}
              </h3>
            );
          case 'list': {
            const ListTag = block.ordered ? 'ol' : 'ul';
            return (
              <ListTag key={i} className="space-y-2">
                {block.items.map((item, n) => (
                  <li key={item} className="relative pl-7">
                    {block.ordered ? (
                      <span
                        aria-hidden="true"
                        className="text-ink-soft absolute top-0 left-0 text-[15px] leading-[inherit] font-semibold tabular-nums"
                      >
                        {n + 1}.
                      </span>
                    ) : (
                      <span
                        aria-hidden="true"
                        className={cn(
                          'absolute top-[0.7em] left-1.5 size-1.5 rounded-full',
                          accentBg[tone],
                        )}
                      />
                    )}
                    <InlineText text={item} />
                  </li>
                ))}
              </ListTag>
            );
          }
          case 'quote':
            return (
              <blockquote key={i} className={cn('border-l-4 py-1 pl-4', borderTone[tone])}>
                <p className="text-[19px] leading-snug font-semibold tracking-[-0.01em]">
                  {block.text}
                </p>
                {block.cite && (
                  <footer className="text-ink-soft mt-2 text-[14px]">— {block.cite}</footer>
                )}
              </blockquote>
            );
          case 'callout':
            return (
              <aside
                key={i}
                className={cn(
                  'bg-ink/[0.04] rounded-2xl border-l-4 px-4 py-3 text-[15px] leading-[1.5]',
                  borderTone[block.tone ?? tone],
                )}
              >
                {block.title && <p className="font-bold">{block.title}</p>}
                <p className={cn('text-ink-soft', block.title && 'mt-0.5')}>
                  <InlineText text={block.text} />
                </p>
              </aside>
            );
          case 'code':
            return (
              <pre
                key={i}
                className="bg-night text-cream overflow-x-auto rounded-2xl border border-white/10 p-4 font-mono text-[13px] leading-relaxed"
              >
                <code data-lang={block.lang}>{block.code}</code>
              </pre>
            );
          default:
            return (
              <p key={i}>
                <InlineText text={block.text} />
              </p>
            );
        }
      })}
    </div>
  );
}

/** The author's photo, cropped to the face, in a circle on the accent colour. */
export function AuthorAvatar({ tone, size }: { tone: Accent; size: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={cn('relative shrink-0 overflow-hidden rounded-full', accentBg[tone])}
    >
      <Image
        src={authorPhoto}
        alt=""
        sizes={`${size * 4}px`}
        className="absolute top-[4%] left-1/2 w-[190%] max-w-none -translate-x-1/2"
      />
    </span>
  );
}

/** "Written by" as a row at the end of a piece: photo, name, a line, and two links. */
export function AuthorCard({ tone }: { tone: Accent }) {
  return (
    <aside aria-label="About the author" className="border-ink/10 flex gap-3 border-b px-4 py-4">
      <AuthorAvatar tone={tone} size={44} />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1 text-[15px] font-bold">
          {site.name} <Verified />
        </p>
        <p className="text-ink-soft text-[14px]">Written by</p>
        <p className="mt-1 text-[15px] leading-[1.45]">
          {site.tagline} {site.description}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <FeedButton href="/collaborate" variant="outline">
            Build with me
          </FeedButton>
          <Link
            href="/about"
            className="decoration-build px-2 text-[15px] font-medium underline decoration-2 underline-offset-4"
          >
            More about me
          </Link>
        </div>
      </div>
    </aside>
  );
}

/** BreadcrumbList schema for a page whose visible trail is the feed bar's back arrow. */
export function BreadcrumbJsonLd({ crumbs }: { crumbs: Crumb[] }) {
  const trail = [{ label: 'Home', href: '/' }, ...crumbs];
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: trail.map((crumb, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: crumb.label,
          item: absoluteUrl(crumb.href),
        })),
      }}
    />
  );
}

/** The top of a long post: the author, what kind of piece it is, and any badges. */
export function ArticleByline({
  tone,
  label,
  badges,
}: {
  tone: Accent;
  label: ReactNode;
  badges?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      <Avatar size={44} />
      <p className="min-w-0 flex-1">
        <span className="flex items-center gap-1 text-[15px] font-bold">
          {site.name} <Verified />
        </span>
        <span className="text-ink-soft flex min-w-0 items-center gap-1.5 text-[14px]">
          <span aria-hidden="true" className={cn('size-2 shrink-0 rounded-full', accentBg[tone])} />
          <span className="truncate">{label}</span>
        </span>
      </p>
      {badges && <div className="flex shrink-0 flex-wrap items-center gap-2">{badges}</div>}
    </div>
  );
}

/** A folded "On this page" list, for pieces with several sections. */
export function ArticleContents({ headings }: { headings: Array<{ id: string; text: string }> }) {
  if (headings.length < 3) return null;
  return (
    <details className="border-ink/10 group border-b px-4">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3 text-[15px] font-bold [&::-webkit-details-marker]:hidden">
        On this page
        <span className="text-ink-soft flex items-center gap-2 text-[14px] font-normal">
          {headings.length} sections
          <Icon
            name="chevronDown"
            className="size-4 shrink-0 transition-transform group-open:rotate-180"
          />
        </span>
      </summary>
      <nav aria-label="On this page" className="pb-3">
        <ol className="space-y-0.5">
          {headings.map((h, n) => (
            <li key={h.id}>
              <a
                href={`#${h.id}`}
                className="hover:bg-ink/[0.04] -mx-2 flex gap-3 rounded-lg px-2 py-1.5 text-[15px]"
              >
                <span className="text-ink-soft w-5 shrink-0 tabular-nums">{n + 1}.</span>
                <span className="min-w-0">{h.text}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </details>
  );
}

/** Tags as small chips. */
export function ArticleTags({ tags }: { tags?: string[] }) {
  if (!tags || tags.length === 0) return null;
  return (
    <ul aria-label="Tags" className="flex flex-wrap gap-1.5 px-4 pb-4">
      {tags.map((tag) => (
        <li
          key={tag}
          className="border-ink/15 text-ink-soft rounded-pill border px-2.5 py-0.5 text-[13px]"
        >
          #{tag}
        </li>
      ))}
    </ul>
  );
}

/** The share row under a piece: the phone's share sheet (or copy), then X, LinkedIn, Facebook. */
export function ArticleShare({ href, url, title }: { href: string; url: string; title: string }) {
  return (
    <div className="border-ink/10 flex items-center justify-between gap-4 border-y px-4 py-2">
      <ShareButton href={href} title={title} />
      <ShareLinks url={url} title={title} compact />
    </div>
  );
}

/** Older and newer pieces, as two rows. */
export function NeighbourRows({
  prev,
  next,
}: {
  prev?: { href: string; title: string };
  next?: { href: string; title: string };
}) {
  if (!prev && !next) return null;
  const row = (
    link: { href: string; title: string },
    label: string,
    icon: 'arrowLeft' | 'arrowRight',
  ) => (
    <Link
      href={link.href}
      className="border-ink/10 hover:bg-ink/[0.02] flex items-center gap-3 border-b px-4 py-3 transition-colors"
    >
      <span className="bg-ink/[0.06] grid size-10 shrink-0 place-items-center rounded-full">
        <Icon name={icon} className="size-[18px]" />
      </span>
      <span className="min-w-0">
        <span className="text-ink-soft block text-[14px]">{label}</span>
        <span className="block text-[15px] leading-snug font-bold">{link.title}</span>
      </span>
    </Link>
  );
  return (
    <nav aria-label="More entries">
      {next && row(next, 'Newer', 'arrowRight')}
      {prev && row(prev, 'Older', 'arrowLeft')}
    </nav>
  );
}

export interface ArticleLayoutProps {
  entry: Entry;
  crumbs: Crumb[];
  eyebrow: string;
  /** Short label after the eyebrow, e.g. an issue number. */
  kicker?: string;
  tone: Accent;
  /** Absolute URL for the share links. */
  url: string;
  /** Picture under the headline (a cover). */
  cover?: ReactNode;
  /** Chips next to the byline: status, stage… */
  badges?: ReactNode;
  /** Extra content after the body (lesson, follow along). */
  after?: ReactNode;
  /** Section rendered at the bottom: related entries. */
  related?: ReactNode;
  prev?: { href: string; title: string };
  next?: { href: string; title: string };
  backHref: string;
  backLabel: string;
  /** Where sign-ups from the rail's newsletter card came from. */
  source?: string;
}

/**
 * A long post in the feed column, read like a long post on X: the bar with the way back, the
 * author, the headline, date and reading time, the cover, the body, then tags, share, the author
 * row, older/newer and related rows.
 */
export function ArticleLayout({
  entry,
  crumbs,
  eyebrow,
  kicker,
  tone,
  url,
  cover,
  badges,
  after,
  related,
  prev,
  next,
  backHref,
  backLabel,
  source,
}: ArticleLayoutProps) {
  const headings = entry.body.flatMap((b) => (b.type === 'h2' ? [{ id: b.id, text: b.text }] : []));
  const minutes = readingMinutes(entry.body);
  const section = crumbs[0]?.label ?? backLabel;
  const path = crumbs[crumbs.length - 1]?.href ?? new URL(url).pathname;
  return (
    <FeedPage
      source={source}
      bar={
        <FeedBar
          as="p"
          back={backHref}
          title={section}
          subtitle={[eyebrow, kicker].filter(Boolean).join(' · ')}
        />
      }
    >
      <BreadcrumbJsonLd crumbs={crumbs} />
      <ReadingProgress targetId="article-body" tone={tone} />
      <article>
        <header className="px-4 pt-3">
          <ArticleByline
            tone={tone}
            label={[eyebrow, kicker].filter(Boolean).join(' · ')}
            badges={badges}
          />
          <h1 className="mt-3 text-[26px] leading-[1.2] font-extrabold tracking-[-0.02em] text-balance">
            {entry.title}
          </h1>
          <p className="text-ink-soft mt-2 text-[17px] leading-[1.5]">{entry.summary}</p>
          {cover}
          <p className="text-ink-soft border-ink/10 mt-3 flex flex-wrap gap-x-1.5 border-b pb-3 text-[14px]">
            <time dateTime={entry.publishedAt}>{formatDate(entry.publishedAt)}</time>
            <span aria-hidden="true">·</span>
            <span>{minutes} min read</span>
            {entry.updatedAt && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Updated <time dateTime={entry.updatedAt}>{formatDate(entry.updatedAt)}</time>
                </span>
              </>
            )}
          </p>
        </header>

        <ArticleContents headings={headings} />

        <div id="article-body" className="px-4 pt-4 pb-6">
          <ArticleBody blocks={entry.body} tone={tone} />
          {after && <div className="mt-8 space-y-4">{after}</div>}
        </div>

        <ArticleTags tags={entry.tags} />
        <ArticleShare href={path} url={url} title={entry.title} />
        <AuthorCard tone={tone} />
      </article>

      <NeighbourRows prev={prev} next={next} />

      {related}

      <div className="px-4 py-6">
        <FeedButton href={backHref} variant="outline">
          ← {backLabel}
        </FeedButton>
      </div>
    </FeedPage>
  );
}

/** Rows for index pages (experiments): the category tile, title, date and summary. */
export function EntryList({
  entries,
  basePath,
  label,
}: {
  entries: Array<Entry & { badge?: ReactNode }>;
  basePath: string;
  label: string;
}) {
  return (
    <ul aria-label={label}>
      {entries.map((entry) => (
        <li key={entry.slug}>
          <FeedRow
            href={`${basePath}/${entry.slug}`}
            lead={<IconTile icon={iconFor(entry)} tone={worldFor(entry)} />}
            title={entry.title}
            meta={`${entry.category} · ${formatDate(entry.publishedAt)} · ${readingMinutes(entry.body)} min read`}
            text={entry.summary}
          >
            {entry.badge && <div className="mt-2">{entry.badge}</div>}
          </FeedRow>
        </li>
      ))}
    </ul>
  );
}
