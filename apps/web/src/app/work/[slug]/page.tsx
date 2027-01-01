import { type Accent, Icon, type IconName, accentBg, cn } from '@shimanto/ui';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FeedBar, FeedButton, FeedHeading, FeedRow, IconTile } from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import { JsonLd } from '@/components/page/json-ld';
import { VentureLogo } from '@/components/page/venture-card';
import type { CaseStudy } from '@/content/case-studies';
import {
  type Venture,
  caseStudyOutline,
  toneFor,
  ventureStatusLabel,
  ventureStatusTone,
  ventures,
} from '@/content/catalog';
import { pageMetadata } from '@/lib/seo';
import { absoluteUrl, site } from '@/lib/site';

export const dynamicParams = false;

export function generateStaticParams() {
  return ventures.map((v) => ({ slug: v.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const venture = ventures.find((v) => v.slug === slug);
  if (!venture) return {};
  return pageMetadata({
    title: venture.name,
    description:
      venture.caseStudy?.summary ??
      venture.oneLiner ??
      `${venture.name}: a venture by ${site.name}. Case study in progress.`,
    path: `/work/${venture.slug}`,
  });
}

/** An external link styled as the main pill button. */
function Visit({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className="bg-ink text-canvas rounded-pill inline-flex h-9 items-center gap-1.5 px-4 text-[15px] font-bold transition-opacity hover:opacity-90"
    >
      <span>{children}</span>
      <Icon name="external" className="size-4" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

export default async function VenturePage({ params }: Props) {
  const { slug } = await params;
  const index = ventures.findIndex((v) => v.slug === slug);
  const venture = ventures[index];
  if (!venture) notFound();
  const tone = toneFor(index);
  const nextIndex = (index + 1) % ventures.length;
  const next = ventures[nextIndex]!;
  const story = venture.caseStudy;
  const website = venture.links?.[0];

  const facts = [
    { icon: 'user', term: 'Role', value: venture.role },
    { icon: 'layers', term: 'Category', value: venture.category },
    { icon: 'calendar', term: 'Years', value: venture.years },
  ].filter((f): f is { icon: IconName; term: string; value: string } => Boolean(f.value));

  const description = story?.summary ?? venture.oneLiner;

  return (
    <FeedPage
      source="work-rail"
      bar={
        <FeedBar
          as="p"
          back="/work"
          title={venture.name}
          subtitle={[ventureStatusLabel[venture.status], venture.category]
            .filter(Boolean)
            .join(' · ')}
        />
      }
    >
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: venture.name,
          url: absoluteUrl(`/work/${venture.slug}`),
          creator: { '@type': 'Person', name: site.name },
          ...(description ? { description } : {}),
          ...(website ? { sameAs: website.href } : {}),
        }}
      />

      {/* Header, like a profile: a cover in the venture's colour, the logo, name and facts */}
      <header className="border-ink/10 border-b">
        <div aria-hidden="true" className="border-ink/10 relative h-24 border-b sm:h-32">
          <span className={cn('absolute inset-0 opacity-25', accentBg[tone])} />
        </div>
        <div className="px-4 pb-4">
          <div className="flex items-end justify-between gap-3">
            <VentureLogo
              venture={venture}
              tone={tone}
              size={80}
              className="ring-canvas relative -mt-10 text-2xl ring-4"
            />
            <div className="flex flex-wrap justify-end gap-2 pt-3">
              {website && <Visit href={website.href}>{`Visit ${website.label}`}</Visit>}
            </div>
          </div>
          <h1 className="mt-3 text-[24px] leading-tight font-extrabold tracking-[-0.02em]">
            {venture.name}
          </h1>
          <p className="text-ink-soft mt-0.5 flex flex-wrap items-center gap-x-2 text-[14px]">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={cn('size-2 rounded-full', accentBg[ventureStatusTone[venture.status]])}
              />
              {ventureStatusLabel[venture.status]}
            </span>
          </p>
          <p className="mt-3 text-[15px] leading-[1.5]">
            {venture.oneLiner ??
              'One of the ventures I am building. The full case study is being written.'}
          </p>
          {story && <p className="text-ink-soft mt-2 text-[15px] leading-[1.5]">{story.summary}</p>}
          <dl className="text-ink-soft mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[14px]">
            {facts.map((fact) => (
              <div key={fact.term} className="inline-flex items-center gap-1.5">
                <Icon name={fact.icon} className="size-4" />
                <dt className="sr-only">{fact.term}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
            {venture.productSlug && (
              <div className="inline-flex items-center gap-1.5">
                <Icon name="tag" className="size-4" />
                <dt className="sr-only">In the store</dt>
                <dd>
                  <Link
                    href={`/products/${venture.productSlug}`}
                    className="text-ink decoration-build font-medium underline decoration-2 underline-offset-4"
                  >
                    View product
                  </Link>
                </dd>
              </div>
            )}
          </dl>
        </div>
      </header>

      {story ? (
        <Story venture={venture} story={story} tone={tone} />
      ) : (
        <Outline venture={venture} />
      )}

      <FeedRow
        href={`/work/${next.slug}`}
        lead={
          <VentureLogo venture={next} tone={toneFor(nextIndex)} size={40} className="text-sm" />
        }
        title={`${next.name} →`}
        meta="Next venture"
        text={next.oneLiner}
      />
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-6">
        <p className="min-w-0 flex-1 basis-64 text-[15px]">
          <span className="block font-bold">See everything I’ve built</span>
          <span className="text-ink-soft">
            {ventures.length} ventures, each with its own story.
          </span>
        </p>
        <FeedButton href="/work" variant="outline">
          All builds
        </FeedButton>
      </div>
    </FeedPage>
  );
}

/** The full case study: numbers, problem and build, highlights, audience and stack, outcome. */
function Story({ venture, story, tone }: { venture: Venture; story: CaseStudy; tone: Accent }) {
  const related = (story.related ?? []).flatMap((r) => {
    const v = ventures.find((x) => x.slug === r.slug);
    return v ? [{ ...r, venture: v }] : [];
  });

  return (
    <>
      {story.numbers && story.numbers.length > 0 && (
        <section aria-labelledby="numbers-title" className="border-ink/10 border-b px-4 py-4">
          <h2 id="numbers-title" className="sr-only">
            In numbers
          </h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-3">
            {story.numbers.map((n) => (
              <li key={n.label} className="min-w-0">
                <p className="text-[20px] leading-tight font-extrabold tracking-[-0.01em]">
                  {n.value}
                </p>
                <p className="text-ink-soft text-[13px] leading-snug">{n.label}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="story-title">
        <FeedHeading id="story-title">The story</FeedHeading>
        <div className="border-ink/10 space-y-4 border-b px-4 py-4 text-[15px] leading-[1.5]">
          <div>
            <p className="text-ink-soft text-[13px] font-semibold">The problem</p>
            <p className="mt-0.5">{story.problem}</p>
          </div>
          <div>
            <p className="text-ink-soft text-[13px] font-semibold">What was built</p>
            <p className="mt-0.5">{story.built}</p>
          </div>
          {story.why && (
            <blockquote className={cn('border-l-[3px] pl-4', borderTone[tone])}>
              <p className="text-ink-soft text-[13px] font-semibold">Why it exists</p>
              <p className="mt-0.5 text-[17px] leading-snug font-semibold">“{story.why}”</p>
            </blockquote>
          )}
        </div>
      </section>

      <section aria-labelledby="highlights-title">
        <FeedHeading id="highlights-title">What it does best</FeedHeading>
        <ul>
          {story.highlights.map((item) => (
            <li key={item.title} className="border-ink/10 flex gap-3 border-b px-4 py-3">
              <IconTile icon={item.icon} tone={tone} />
              <div className="min-w-0">
                <h3 className="text-[15px] leading-snug font-bold">{item.title}</h3>
                <p className="text-ink-soft mt-0.5 text-[15px] leading-[1.45]">{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {story.audience && (
        <section aria-labelledby="audience-title">
          <FeedHeading id="audience-title">Who it’s for</FeedHeading>
          <ul className="border-ink/10 space-y-1.5 border-b px-4 py-4 text-[15px] leading-[1.45]">
            {story.audience.map((who) => (
              <li key={who} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className={cn('mt-[9px] size-1.5 shrink-0 rounded-full', accentBg[tone])}
                />
                {who}
              </li>
            ))}
          </ul>
        </section>
      )}

      {story.stack && (
        <section aria-labelledby="stack-title">
          <FeedHeading id="stack-title">System & tech</FeedHeading>
          <ul
            aria-label="Tech stack"
            className="border-ink/10 flex flex-wrap gap-1.5 border-b px-4 py-4"
          >
            {story.stack.map((tech) => (
              <li
                key={tech}
                className="border-ink/15 rounded-pill border px-2.5 py-0.5 text-[13px] font-medium"
              >
                {tech}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="outcome-title">
        <FeedHeading
          id="outcome-title"
          action={
            <span className="text-ink-soft inline-flex items-center gap-1.5 text-[14px]">
              <span
                aria-hidden="true"
                className={cn('size-2 rounded-full', accentBg[ventureStatusTone[venture.status]])}
              />
              {ventureStatusLabel[venture.status]}
            </span>
          }
        >
          Where it stands
        </FeedHeading>
        <div className="border-ink/10 border-b px-4 py-4">
          <p className="text-[15px] leading-[1.5]">{story.outcome}</p>
          <p className="text-ink-soft mt-3 text-[13px]">
            Sources:{' '}
            {story.sources.map((source, i) => (
              <span key={source.href}>
                {i > 0 && ' · '}
                <a
                  href={source.href}
                  target="_blank"
                  rel="noopener"
                  className="underline underline-offset-4 hover:no-underline"
                >
                  {source.label}
                </a>
              </span>
            ))}
          </p>
        </div>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="related-title">
          <FeedHeading id="related-title">Part of the same story</FeedHeading>
          {related.map((r) => (
            <FeedRow
              key={r.slug}
              href={`/work/${r.slug}`}
              lead={
                <VentureLogo
                  venture={r.venture}
                  tone={toneFor(ventures.indexOf(r.venture))}
                  size={40}
                  className="text-sm"
                />
              }
              title={r.venture.name}
              text={r.note}
            />
          ))}
        </section>
      )}
    </>
  );
}

/** The quote rule in the venture's colour. */
const borderTone: Record<Accent, string> = {
  build: 'border-build',
  create: 'border-create',
  spark: 'border-spark',
  signal: 'border-signal',
  idea: 'border-idea',
};

/** Shown while a venture has no case study yet. */
function Outline({ venture }: { venture: Venture }) {
  return (
    <section aria-labelledby="case-title">
      <FeedHeading id="case-title">Case study in progress</FeedHeading>
      <div className="border-ink/10 border-b px-4 py-4 text-[15px] leading-[1.5]">
        <p className="font-bold">The full story of {venture.name} is being written.</p>
        <p className="text-ink-soft mt-1">
          Real numbers, real screenshots, real lessons, or nothing at all. Here is what it will
          cover.
        </p>
      </div>
      <ol>
        {caseStudyOutline.map((item, i) => (
          <li
            key={item}
            className="border-ink/10 flex items-center gap-3 border-b px-4 py-2.5 text-[15px]"
          >
            <span className="text-ink-soft w-5 font-mono text-[12px]">
              {String(i + 1).padStart(2, '0')}
            </span>
            {item}
          </li>
        ))}
      </ol>
    </section>
  );
}
