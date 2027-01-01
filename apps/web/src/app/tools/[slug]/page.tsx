import { Icon, type IconName } from '@shimanto/ui';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FeedBar, FeedButton, FeedFaq, FeedHeading } from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import { BreadcrumbLd } from '@/components/page/breadcrumb-ld';
import { JsonLd } from '@/components/page/json-ld';
import { ScreenshotSlider } from '@/components/page/screenshot-slider';
import {
  CapabilityRows,
  Checklist,
  EnginesFeed,
  InfoRow,
  ToolboxFeed,
} from '@/components/page/tool-detail';
import { ToolRow } from '@/components/page/tool-row';
import { GatedDownload } from '@/components/skills/gated-download';
import { shortDate } from '@/components/timeline/meta';
import { priceLabel, tools } from '@/content/tools';
import { pageMetadata } from '@/lib/seo';
import { toolDownloadHref } from '@/lib/skill-access';
import { absoluteUrl, site } from '@/lib/site';

export const dynamicParams = false;

export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tool = tools.find((t) => t.slug === slug);
  if (!tool) return {};
  const meta = pageMetadata({
    title: tool.name,
    description: tool.tagline,
    path: `/tools/${tool.slug}`,
  });
  const cover = tool.screenshots[0];
  return cover
    ? { ...meta, openGraph: { ...meta.openGraph, images: [{ url: cover.src, alt: cover.alt }] } }
    : meta;
}

/** Icons for the spec rows and tag chips, keyed by their label. */
const factIcons: Record<string, IconName> = {
  'Works on': 'monitor',
  'Works in': 'globe',
  Licence: 'code',
  'Account needed': 'user',
  Exports: 'download',
};

const tagIcons: Record<string, IconName> = {
  'Open source': 'code',
  'Video editing': 'video',
  'Local AI': 'cpu',
  Creators: 'users',
  ChatGPT: 'chat',
  AI: 'spark',
  Automation: 'repeat',
  Instagram: 'heart',
  'Data export': 'download',
  'Marketing research': 'chart',
};

/** The external "get it" link, a solid pill. */
function GetIt({ href, children }: { href: string; children: string }) {
  return (
    <FeedButton href={href} external>
      {children}
      <Icon name="external" className="size-4" />
      <span className="sr-only">(opens in a new tab)</span>
    </FeedButton>
  );
}

/** The repo link for an open-source tool, an outlined pill. */
function SourceLink({ href }: { href: string }) {
  return (
    <FeedButton href={href} variant="outline" external>
      <Icon name="github" className="size-4" />
      View source
      <span className="sr-only">(opens in a new tab)</span>
    </FeedButton>
  );
}

export default async function ToolPage({ params }: Props) {
  const { slug } = await params;
  const tool = tools.find((t) => t.slug === slug);
  if (!tool) notFound();
  const others = tools.filter((t) => t.slug !== tool.slug);
  // Free tools are handed out by email (it grows the list); paid ones link to the store.
  const free = !tool.price;
  const price = priceLabel(tool);

  return (
    <FeedPage
      source={`tool-rail:${tool.slug}`}
      bar={<FeedBar as="p" back="/tools" title="Tools" subtitle={tool.kind} />}
    >
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: tool.name,
          description: tool.tagline,
          url: absoluteUrl(`/tools/${tool.slug}`),
          applicationCategory:
            tool.kind === 'Chrome extension'
              ? 'BrowserApplication'
              : tool.kind === 'Source code'
                ? 'DeveloperApplication'
                : 'MultimediaApplication',
          operatingSystem: tool.os ?? 'Chrome',
          ...(tool.source && !free && { codeRepository: tool.source }),
          image: absoluteUrl(tool.logo.src),
          author: { '@type': 'Person', name: site.name },
          offers: { '@type': 'Offer', price: tool.price ? tool.price.replace(/[^\d.]/g, '') : '0' },
        }}
      />
      <BreadcrumbLd
        items={[
          { label: 'Tools', href: '/tools' },
          { label: tool.name, href: `/tools/${tool.slug}` },
        ]}
      />

      {/* The header, like a profile: logo, name, one meta line, what it does, then the action. */}
      <header className="border-ink/10 border-b px-4 pt-4 pb-5">
        <div className="flex items-start gap-3">
          <Image
            src={tool.logo.src}
            alt={tool.logo.alt}
            width={96}
            height={96}
            priority
            className="border-ink/10 size-12 shrink-0 rounded-xl border"
          />
          <div className="min-w-0">
            <h1 className="text-[24px] leading-tight font-extrabold tracking-[-0.02em] text-balance">
              {tool.name}
            </h1>
            <p className="text-ink-soft mt-0.5 text-[14px]">
              {[tool.kind, tool.os, tool.publishedAt && shortDate(tool.publishedAt)]
                .filter(Boolean)
                .join(' · ')}
              {' · '}
              <span className={free ? 'text-ink font-bold' : 'text-ink font-medium'}>{price}</span>
            </p>
          </div>
        </div>
        <p className="mt-3 text-[15px] leading-[1.5]">{tool.tagline}</p>
        {tool.tags.length > 0 && (
          <ul aria-label="Tags" className="mt-3 flex flex-wrap gap-1.5">
            {tool.tags.map((tag) => (
              <li
                key={tag}
                className="border-ink/15 text-ink-soft rounded-pill inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-[13px]"
              >
                <Icon name={tagIcons[tag] ?? 'tag'} className="size-3.5" strokeWidth={2} />
                {tag}
              </li>
            ))}
          </ul>
        )}

        {free ? (
          <div
            id="get"
            className="border-ink/10 mt-4 scroll-mt-32 rounded-2xl border p-4 lg:scroll-mt-20"
          >
            <p className="text-[15px] font-bold">Free. Go grab it.</p>
            <p className="text-ink-soft mt-0.5 mb-3 text-[14px] leading-snug">
              Enter your email and the download link comes straight to you. The same email unlocks
              every other free tool and AI skill on the site.
            </p>
            <GatedDownload
              tool={tool.slug}
              source={`tool:${tool.slug}`}
              href={toolDownloadHref(tool.slug)}
              label={tool.cta}
              cta="Email me the download"
              autoStart
            />
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <GetIt href={tool.href}>{tool.cta}</GetIt>
            {tool.source ? (
              <SourceLink href={tool.source} />
            ) : (
              <FeedButton href="/tools" variant="outline">
                All tools
              </FeedButton>
            )}
          </div>
        )}
      </header>

      {/* A spec sheet: the price is already in the meta line. */}
      {tool.facts.length > 0 && (
        <dl className="border-ink/10 border-b px-4 py-3 text-[14px]">
          {tool.facts.map((fact) => (
            <div key={fact.term} className="flex items-baseline gap-3 py-1">
              <dt className="text-ink-soft flex w-36 shrink-0 items-center gap-2">
                <Icon name={factIcons[fact.term] ?? 'info'} className="size-3.5 shrink-0" />
                {fact.term}
              </dt>
              <dd className="min-w-0 font-medium">{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {tool.screenshots.length > 0 && (
        <div className="border-ink/10 border-b px-4 py-4">
          <ScreenshotSlider
            shots={tool.screenshots}
            video={tool.youtubeId ? { id: tool.youtubeId, title: `${tool.name} video` } : undefined}
          />
        </div>
      )}

      {tool.toolbox ? (
        <ToolboxFeed tool={tool} groups={tool.toolbox} />
      ) : (
        <CapabilityRows tool={tool} />
      )}

      {tool.engines && <EnginesFeed engines={tool.engines} tone={tool.tone} />}

      <section aria-labelledby="details-title">
        <FeedHeading id="details-title">The details</FeedHeading>
        <Checklist items={tool.features} className="border-ink/10 border-b px-4 py-4" />
      </section>

      {tool.audience.length > 0 && (
        <section aria-labelledby="audience-title">
          <FeedHeading id="audience-title">Who it’s for</FeedHeading>
          <Checklist items={tool.audience} className="border-ink/10 border-b px-4 py-4" />
        </section>
      )}

      {tool.privacy && (
        <InfoRow icon="shield" tone={tool.tone} title="Private by design">
          <p className="mt-0.5 text-[15px] leading-[1.45]">{tool.privacy}</p>
          {tool.disclaimer && (
            <p className="text-ink-soft mt-2 text-[14px] leading-snug">{tool.disclaimer}</p>
          )}
        </InfoRow>
      )}

      {tool.faq && (
        <section aria-labelledby="faq-title">
          <FeedHeading id="faq-title">Good questions</FeedHeading>
          <FeedFaq items={tool.faq} />
        </section>
      )}

      <div className="border-ink/10 flex flex-wrap items-center justify-between gap-3 border-b px-4 py-5">
        <p className="min-w-0 flex-1 basis-56 text-[15px]">
          <span className="block font-bold">
            {free ? 'Free. Go grab it.' : 'Ready when you are.'}
          </span>
          <span className="text-ink-soft">
            {free
              ? 'One email unlocks every free tool and AI skill here.'
              : `${tool.price}, straight from the store.`}
          </span>
        </p>
        {free ? (
          <FeedButton href="#get" variant="green">
            <Icon name="download" className="size-4" />
            {tool.cta}
          </FeedButton>
        ) : (
          <GetIt href={tool.href}>{tool.cta}</GetIt>
        )}
      </div>

      {others.length > 0 && (
        <section aria-labelledby="more-title">
          <FeedHeading
            id="more-title"
            action={
              <Link href="/tools" className="decoration-build underline underline-offset-4">
                All tools
              </Link>
            }
          >
            Other things I built
          </FeedHeading>
          {others.slice(0, 3).map((other) => (
            <ToolRow key={other.slug} tool={other} />
          ))}
        </section>
      )}
    </FeedPage>
  );
}
