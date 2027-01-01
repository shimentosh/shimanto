import { accentBg, cn } from '@shimanto/ui';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PostRow } from '@/components/blog/post-row';
import { ReadingProgress } from '@/components/blog/reading-progress';
import { ShareLinks } from '@/components/blog/share-links';
import { FeedBar, FeedButton, FeedHeading, FeedTabs } from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import { ArticleBody, formatDate } from '@/components/page/article';
import { JsonLd } from '@/components/page/json-ld';
import { PlaybookChecklist } from '@/components/playbook/playbook-checklist';
import { PlaybookRow } from '@/components/playbook/playbook-row';
import { PlaybookSteps } from '@/components/playbook/playbook-steps';
import { TemplateDownloads } from '@/components/playbook/template-downloads';
import { Avatar, Verified } from '@/components/timeline/meta';
import { playbooks } from '@/content/playbooks';
import { postsIn } from '@/lib/blog';
import {
  getPlaybook,
  playbookWorld,
  relatedPlaybooks,
  sortedPlaybooks,
  stepCount,
  templateHref,
} from '@/lib/playbooks';
import { pageMetadata } from '@/lib/seo';
import { absoluteUrl, site } from '@/lib/site';

export const dynamicParams = false;

export function generateStaticParams() {
  return playbooks.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const playbook = getPlaybook(slug);
  if (!playbook) return {};
  return pageMetadata({
    title: playbook.title,
    description: playbook.summary,
    path: `/playbooks/${playbook.slug}`,
  });
}

/** Blog categories whose notes pair well with each playbook category. */
const relatedTopics: Record<string, string[]> = {
  Frameworks: ['Business', 'Marketing', 'Founder notes'],
  Systems: ['Automation', 'Founder notes'],
  Workflows: ['Automation', 'AI', 'Marketing'],
  SOPs: ['Automation', 'Product building'],
};

export default async function PlaybookPage({ params }: Props) {
  const { slug } = await params;
  const all = sortedPlaybooks();
  const index = all.findIndex((p) => p.slug === slug);
  const playbook = all[index];
  if (!playbook) notFound();
  const tone = playbookWorld(playbook);
  const newer = all[index - 1];
  const older = all[index + 1];
  const related = relatedPlaybooks(playbook);
  const posts = postsIn(relatedTopics[playbook.category] ?? ['Automation']);
  const url = absoluteUrl(`/playbooks/${playbook.slug}`);
  const templates = playbook.templates.length;

  const sections = [
    { href: '#overview', label: 'Overview' },
    { href: '#steps', label: 'Steps', count: playbook.steps.length },
    { href: '#checklist', label: 'Checklist' },
    ...(templates ? [{ href: '#templates', label: 'Templates', count: templates }] : []),
  ];

  const facts = [
    { term: 'You’ll get', value: playbook.outcome },
    { term: 'Best for', value: playbook.audience },
    { term: 'Time', value: playbook.time },
    { term: 'Level', value: playbook.level },
  ];

  // Below the sticky bar and its tabs.
  const anchor = 'scroll-mt-44 lg:scroll-mt-28';

  return (
    <FeedPage
      source="playbook-rail"
      bar={
        <FeedBar
          as="p"
          back="/playbooks"
          title="Playbook"
          subtitle={`${playbook.category} · ${stepCount(playbook)} · ${playbook.time}`}
        >
          <FeedTabs label="On this page" items={sections} />
        </FeedBar>
      }
    >
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'HowTo',
          name: playbook.title,
          description: playbook.summary,
          url,
          author: { '@type': 'Person', name: site.name },
          datePublished: playbook.publishedAt,
          tool: playbook.tools.map((name) => ({ '@type': 'HowToTool', name })),
          step: playbook.steps.map((s, i) => ({
            '@type': 'HowToStep',
            position: i + 1,
            name: s.title,
            text: s.body,
            url: `${url}#steps`,
          })),
        }}
      />
      <ReadingProgress targetId="playbook-body" tone={tone} />

      {/* Header, like the top of a post: who wrote it, the title, what you get */}
      <header className="border-ink/10 border-b px-4 pt-3 pb-4">
        <div className="flex items-center gap-3">
          <Avatar size={40} />
          <p className="min-w-0 text-[15px] leading-tight">
            <span className="flex items-center gap-1 font-bold">
              {site.name} <Verified />
            </span>
            <span className="text-ink-soft block text-[14px]">
              <time dateTime={playbook.publishedAt}>{formatDate(playbook.publishedAt)}</time>
            </span>
          </p>
        </div>
        <p className="text-ink-soft mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px]">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className={cn('size-2 rounded-full', accentBg[tone])} />
            {playbook.category}
          </span>
          <span aria-hidden="true">·</span>
          <span>{stepCount(playbook)}</span>
          {templates > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {templates} template{templates === 1 ? '' : 's'}
              </span>
            </>
          )}
        </p>
        <h1 className="mt-1.5 text-[24px] leading-tight font-extrabold tracking-[-0.02em] text-balance">
          {playbook.title}
        </h1>
        <p className="text-ink-soft mt-1.5 text-[15px] leading-[1.5]">{playbook.summary}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <FeedButton href="#steps">Start the playbook</FeedButton>
          {playbook.templates[0] && (
            <a
              href={templateHref(playbook, playbook.templates[0])}
              download={playbook.templates[0].file}
              className="border-ink/25 hover:bg-ink/5 rounded-pill inline-flex h-9 items-center gap-1.5 border px-4 text-[15px] font-bold transition-colors"
            >
              Download the template ↓
            </a>
          )}
        </div>

        <dl className="border-ink/10 mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t pt-4">
          {facts.map((fact) => (
            <div key={fact.term} className="min-w-0">
              <dt className="text-ink-soft text-[13px]">{fact.term}</dt>
              <dd className="text-[15px] leading-snug font-medium">{fact.value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-ink-soft mt-3 text-[14px]">
          <span className="text-ink font-medium">Tools:</span> {playbook.tools.join(' · ')}
        </p>
      </header>

      <div id="playbook-body">
        <section id="overview" aria-labelledby="overview-title" className={anchor}>
          <FeedHeading id="overview-title">Overview</FeedHeading>
          <div className="border-ink/10 border-b px-4 py-4">
            <ArticleBody blocks={playbook.body} tone={tone} />
          </div>
        </section>

        <section id="steps" aria-labelledby="steps-title" className={anchor}>
          <FeedHeading
            id="steps-title"
            action={
              <span className="text-ink-soft text-[14px] font-normal">
                {stepCount(playbook)} · {playbook.time}
              </span>
            }
          >
            The steps
          </FeedHeading>
          <div className="border-ink/10 border-b px-4 py-4">
            <PlaybookSteps steps={playbook.steps} tone={tone} />
          </div>
        </section>

        <section id="checklist" aria-labelledby="checklist-title" className={anchor}>
          <FeedHeading
            id="checklist-title"
            action={
              <span className="text-ink-soft text-[14px] font-normal">Before you call it done</span>
            }
          >
            The checklist
          </FeedHeading>
          <div className="border-ink/10 border-b px-4 py-4">
            <PlaybookChecklist slug={playbook.slug} items={playbook.checklist} tone={tone} />
          </div>
        </section>

        {templates > 0 && (
          <section id="templates" aria-labelledby="templates-title" className={anchor}>
            <FeedHeading
              id="templates-title"
              action={
                <span className="text-ink-soft text-[14px] font-normal">Free to download</span>
              }
            >
              Templates
            </FeedHeading>
            <TemplateDownloads playbook={playbook} tone={tone} />
          </section>
        )}
      </div>

      <div className="border-ink/10 flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4">
        <p className="min-w-0 flex-1 basis-64 text-[15px]">
          <span className="block font-bold">Use this playbook</span>
          <span className="text-ink-soft">
            Want it running in your business, not just on paper?
          </span>
        </p>
        <FeedButton href="/collaborate?intent=CONSULTING" variant="outline">
          Set it up with me
        </FeedButton>
      </div>

      {/* Who wrote it, and sharing */}
      <div className="border-ink/10 border-b px-4 py-4">
        <div className="flex gap-3">
          <Avatar size={40} />
          <div className="min-w-0 flex-1 text-[15px] leading-[1.5]">
            <p className="flex items-center gap-1 font-bold">
              Written by {site.name} <Verified />
            </p>
            <p className="text-ink-soft">
              {site.tagline} {site.description}
            </p>
            <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-medium">
              <Link
                href="/collaborate"
                className="decoration-build underline decoration-2 underline-offset-4"
              >
                Build with me
              </Link>
              <Link href="/about" className="hover:underline">
                More about me
              </Link>
            </p>
          </div>
        </div>
        <div className="mt-4">
          <ShareLinks url={url} title={playbook.title} />
        </div>
      </div>

      {(older || newer) && (
        <nav aria-label="More playbooks" className="border-ink/10 border-b">
          {[older && { label: '← Older', item: older }, newer && { label: 'Newer →', item: newer }]
            .filter((x): x is { label: string; item: NonNullable<typeof older> } => Boolean(x))
            .map(({ label, item }) => (
              <Link
                key={item.slug}
                href={`/playbooks/${item.slug}`}
                className="group hover:bg-ink/[0.02] border-ink/10 block border-b px-4 py-3 transition-colors last:border-b-0"
              >
                <span className="text-ink-soft block text-[13px]">{label}</span>
                <span className="block text-[15px] leading-snug font-bold group-hover:underline">
                  {item.title}
                </span>
              </Link>
            ))}
        </nav>
      )}

      {related.length > 0 && (
        <section aria-labelledby="related-title">
          <FeedHeading
            id="related-title"
            action={
              <Link href="/playbooks" className="hover:underline">
                All playbooks
              </Link>
            }
          >
            More playbooks
          </FeedHeading>
          {related.map((p) => (
            <PlaybookRow key={p.slug} playbook={p} />
          ))}
        </section>
      )}

      {posts.length > 0 && (
        <section aria-labelledby="posts-title">
          <FeedHeading
            id="posts-title"
            action={
              <Link href="/blog" className="hover:underline">
                All notes
              </Link>
            }
          >
            Read the thinking behind it
          </FeedHeading>
          {posts.map((post) => (
            <PostRow key={post.slug} post={post} headingLevel="h3" />
          ))}
        </section>
      )}
    </FeedPage>
  );
}
