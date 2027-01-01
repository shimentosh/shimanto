import { type PublicMedia, SKILL_PREVIEW_LINES, youtubeId } from '@shimanto/types';
import { Icon } from '@shimanto/ui';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { FeedBar, FeedButton, FeedHeading, IconTile } from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import { BreadcrumbLd } from '@/components/page/breadcrumb-ld';
import { InlineText } from '@/components/page/inline-text';
import { JsonLd } from '@/components/page/json-ld';
import { ScreenshotSlider } from '@/components/page/screenshot-slider';
import { YouTubeLite } from '@/components/page/youtube-lite';
import { AgentLogo } from '@/components/skills/agent-logo';
import { CATEGORY_LOOK, agentLabel, categoryOf, downloadsLabel } from '@/components/skills/meta';
import { SkillGet } from '@/components/skills/skill-get';
import { SkillRow } from '@/components/skills/skill-row';
import { pageMetadata } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';
import { getSkill, getSkills } from '@/lib/skills';

/** Skills added later render on demand, then stay cached until the API refreshes them. */
export const dynamicParams = true;
export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getSkills()).map((s) => ({ slug: s.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const skill = await getSkill(slug);
  if (!skill) return {};
  const category = categoryOf(skill.category).label;
  const forAgent = skill.agents.includes('claude-code')
    ? 'Claude Code'
    : agentLabel(skill.agents[0] ?? 'claude-code');
  return {
    ...pageMetadata({
      title: `${skill.name}: Free ${category} Skill for ${forAgent}`,
      description: skill.summary,
      path: `/skills/${skill.slug}`,
      image: skill.cover
        ? {
            url: skill.cover.url,
            width: skill.cover.width ?? undefined,
            height: skill.cover.height ?? undefined,
            alt: skill.cover.alt ?? skill.name,
          }
        : undefined,
    }),
    keywords: [
      skill.name.toLowerCase(),
      `${category.toLowerCase()} skill`,
      ...skill.agents.map((a) => `${agentLabel(a).toLowerCase()} skill`),
      ...skill.tags,
      'SKILL.md',
      'free ai skill',
    ],
  };
}

/** A date as "12 Jan 2026". */
const shortDate = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : null;

/** The description's light markdown: paragraphs, "## " headings and "- " lists, with links. */
function Description({ text }: { text: string }) {
  const blocks = text.trim().split(/\n\s*\n/);
  return (
    <div className="space-y-3 text-[15px] leading-[1.5]">
      {blocks.map((block, i) => {
        const lines = block.split('\n').map((l) => l.trim());
        if (lines[0]?.startsWith('## ')) {
          return (
            <h3 key={i} className="pt-2 text-[17px] leading-snug font-bold">
              {lines[0].slice(3)}
            </h3>
          );
        }
        if (lines.every((l) => /^[-*] /.test(l))) {
          return (
            <ul key={i} className="space-y-1.5">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-2.5">
                  <Icon name="check" className="text-ink-soft mt-[3px] size-4 shrink-0" />
                  <span>
                    <InlineText text={l.slice(2)} />
                  </span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i}>
            <InlineText text={lines.join(' ')} />
          </p>
        );
      })}
    </div>
  );
}

/** An uploaded image as a slide: sizes come from the upload, with a safe default. */
const toShot = (m: PublicMedia) => ({
  src: m.url,
  alt: m.alt ?? '',
  width: m.width ?? 1600,
  height: m.height ?? 1000,
});

/** A numbered step in "How to use it". */
function Step({ n, children }: { n: number; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="bg-ink text-canvas grid size-6 shrink-0 place-items-center rounded-full text-[13px] font-bold">
        {n}
      </span>
      <span className="min-w-0">{children}</span>
    </li>
  );
}

const code = 'bg-ink/5 text-ink rounded px-1 py-0.5 text-[13px] break-all';

export default async function SkillPage({ params }: Props) {
  const { slug } = await params;
  const skill = await getSkill(slug);
  if (!skill) notFound();

  const category = categoryOf(skill.category);
  const look = CATEGORY_LOOK[skill.category];
  const more = skill.lines - SKILL_PREVIEW_LINES;
  const related = (await getSkills())
    .filter((s) => s.slug !== skill.slug)
    .sort((a, b) => Number(b.category === skill.category) - Number(a.category === skill.category))
    .slice(0, 3);
  const folder = `~/.claude/skills/${skill.slug}/`;
  const shots = [...(skill.cover ? [skill.cover] : []), ...skill.gallery].map(toShot);
  const videoId = skill.videoUrl ? youtubeId(skill.videoUrl) : null;
  const video = videoId ? { id: videoId, title: `${skill.name} demo` } : undefined;
  const url = absoluteUrl(`/skills/${skill.slug}`);
  const updated = shortDate(skill.updatedAt);
  const categoryHref = `/skills/category/${skill.category}`;
  const facts = [
    { label: 'Category', value: category.label, href: categoryHref },
    { label: 'Format', value: skill.hasFile ? 'Skill folder (.zip)' : 'SKILL.md' },
    ...(skill.version ? [{ label: 'Version', value: `v${skill.version}` }] : []),
    ...(skill.lines > 0 ? [{ label: 'Length', value: `${skill.lines} lines` }] : []),
    { label: 'Downloads', value: downloadsLabel(skill.downloads) },
    ...(updated ? [{ label: 'Updated', value: updated }] : []),
    { label: 'Price', value: 'Free' },
  ];

  return (
    <FeedPage
      source={`skill-rail:${skill.slug}`}
      bar={<FeedBar as="p" back="/skills" title="AI skills" subtitle={`${category.label} skill`} />}
    >
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: skill.name,
          description: skill.summary,
          url,
          applicationCategory: 'DeveloperApplication',
          applicationSubCategory: `${category.label} AI skill`,
          operatingSystem: skill.agents.map(agentLabel).join(', '),
          keywords: skill.tags.join(', ') || undefined,
          ...(skill.version ? { softwareVersion: skill.version } : {}),
          ...(skill.cover ? { image: skill.cover.url } : {}),
          ...(shots.length > 1 ? { screenshot: shots.map((s) => s.src) } : {}),
          ...(skill.publishedAt ? { datePublished: skill.publishedAt } : {}),
          dateModified: skill.updatedAt,
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD', url },
          author: { '@type': 'Person', name: 'Shimanto', url: absoluteUrl('/') },
        }}
      />
      <BreadcrumbLd
        items={[
          { label: 'Skills', href: '/skills' },
          { label: category.label, href: categoryHref },
          { label: skill.name, href: `/skills/${skill.slug}` },
        ]}
      />

      {/* The header, like a profile: tile, name, one meta line, what it does, then the download. */}
      <header className="border-ink/10 border-b px-4 pt-4 pb-5">
        <div className="flex items-start gap-3">
          <IconTile icon={look.icon} tone={look.tone} className="size-12" />
          <div className="min-w-0">
            <h1 className="text-[24px] leading-tight font-extrabold tracking-[-0.02em] text-balance">
              {skill.name}
            </h1>
            <p className="text-ink-soft mt-0.5 text-[14px]">
              <Link href={categoryHref} className="hover:text-ink hover:underline">
                {category.label} skill
              </Link>
              {' · '}
              {downloadsLabel(skill.downloads)}
              {skill.version && ` · v${skill.version}`}
              {updated && ` · ${updated}`}
            </p>
          </div>
        </div>
        <p className="mt-3 text-[15px] leading-[1.5]">{skill.summary}</p>
        <ul aria-label="Works with" className="mt-3 flex flex-wrap gap-1.5">
          {skill.agents.map((agent) => (
            <li key={agent}>
              <Link
                href={`/skills/for/${agent}`}
                className="border-ink/15 hover:bg-ink/5 rounded-pill inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-[13px] font-medium transition-colors"
              >
                <AgentLogo agent={agent} className="size-3.5" />
                {agentLabel(agent)}
              </Link>
            </li>
          ))}
          {skill.tags.map((tag) => (
            <li key={tag} className="text-ink-soft rounded-pill bg-ink/5 px-2.5 py-0.5 text-[13px]">
              #{tag}
            </li>
          ))}
        </ul>

        <div
          id="get"
          className="border-ink/10 mt-4 scroll-mt-32 rounded-2xl border p-4 lg:scroll-mt-20"
        >
          <p className="text-[15px] font-bold">Get {skill.name} free</p>
          <p className="text-ink-soft mt-0.5 mb-3 text-[14px] leading-snug">
            Enter your email and the download link comes straight to your inbox. It unlocks every
            skill in the library too.
          </p>
          <SkillGet slug={skill.slug} hasFile={skill.hasFile} />
          {skill.requirements.length > 0 && (
            <div className="border-ink/10 mt-4 border-t pt-3">
              <p className="text-[14px] font-bold">What you need</p>
              <ul className="text-ink-soft mt-1.5 space-y-1 text-[14px]">
                {skill.requirements.map((item) => (
                  <li key={item} className="flex gap-2">
                    <Icon name="check" className="text-ink mt-[3px] size-3.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {skill.demoUrl && (
          <div className="mt-3">
            <FeedButton href={skill.demoUrl} variant="outline" external>
              See a live example
              <Icon name="external" className="size-4" />
              <span className="sr-only">(opens in a new tab)</span>
            </FeedButton>
          </div>
        )}
      </header>

      {(shots.length > 0 || video) && (
        <div className="border-ink/10 border-b px-4 py-4">
          {shots.length > 0 ? (
            <ScreenshotSlider shots={shots} video={video} unoptimized />
          ) : (
            <YouTubeLite id={video!.id} title={video!.title} />
          )}
        </div>
      )}

      <dl className="border-ink/10 grid grid-cols-2 gap-x-6 gap-y-2 border-b px-4 py-4 text-[14px]">
        {facts.map((fact) => (
          <div key={fact.label} className="flex min-w-0 justify-between gap-3">
            <dt className="text-ink-soft">{fact.label}</dt>
            <dd className="truncate text-right font-medium">
              {fact.href ? (
                <Link href={fact.href} className="decoration-build underline underline-offset-4">
                  {fact.value}
                </Link>
              ) : (
                fact.value
              )}
            </dd>
          </div>
        ))}
      </dl>

      {skill.description && (
        <div className="border-ink/10 border-b px-4 py-4">
          <Description text={skill.description} />
        </div>
      )}

      {skill.examples.length > 0 && (
        <section aria-labelledby="examples-title">
          <FeedHeading id="examples-title">See it in action</FeedHeading>
          <ol>
            {skill.examples.map((example, i) => (
              <li key={i} className="border-ink/10 border-b px-4 py-4">
                {example.title && <p className="mb-2 text-[15px] font-bold">{example.title}</p>}
                <div className="flex justify-end">
                  <div className="bg-ink/[0.06] max-w-[85%] rounded-2xl rounded-br-md px-3.5 py-2.5">
                    <p className="text-ink-soft flex items-center gap-1.5 text-[12px] font-semibold">
                      <Icon name="chat" className="size-3.5" />
                      You ask
                    </p>
                    <p className="mt-1 text-[15px] leading-[1.45] whitespace-pre-wrap">
                      {example.prompt}
                    </p>
                  </div>
                </div>
                <div className="border-ink/10 bg-build/10 mt-2 rounded-2xl rounded-bl-md border px-3.5 py-2.5">
                  <p className="text-ink-soft flex items-center gap-1.5 text-[12px] font-semibold">
                    <Icon name="spark" className="size-3.5" />
                    You get
                  </p>
                  <p className="mt-1 max-h-80 overflow-auto text-[15px] leading-[1.45] whitespace-pre-wrap">
                    {example.result}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {skill.preview && (
        <section aria-labelledby="inside-title">
          <FeedHeading id="inside-title">Inside the skill</FeedHeading>
          <div className="border-ink/10 border-b px-4 py-4">
            <div className="bg-night text-cream/90 relative overflow-hidden rounded-2xl">
              <p className="border-cream/10 text-cream/60 flex items-center gap-2 border-b px-4 py-2.5 font-mono text-[12px]">
                <Icon name="file" className="size-3.5" />
                {skill.hasFile ? `${skill.slug}/SKILL.md` : 'SKILL.md'}
              </p>
              <pre className="max-h-[360px] overflow-hidden px-4 py-3 font-mono text-[12.5px] leading-relaxed whitespace-pre-wrap">
                {skill.preview}
              </pre>
              {more > 0 && (
                <div className="from-night via-night/90 absolute inset-x-0 bottom-0 flex h-24 items-end bg-gradient-to-t to-transparent px-4 pb-3">
                  <a href="#get" className="text-cream text-[13px] font-medium hover:underline">
                    <Icon name="lock" className="mr-1.5 inline size-3.5 align-[-2px]" />
                    {more} more line{more === 1 ? '' : 's'} in the free download
                  </a>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="use-title">
        <FeedHeading id="use-title">How to use it</FeedHeading>
        <ol className="border-ink/10 space-y-3 border-b px-4 py-4 text-[15px] leading-[1.5]">
          <Step n={1}>
            <a href="#get" className="decoration-build underline underline-offset-4">
              Get the skill free
            </a>{' '}
            with your email, then download it.
          </Step>
          <Step n={2}>
            For Claude Code, put {skill.hasFile ? 'the unzipped folder' : 'SKILL.md'} in{' '}
            <code className={code}>{folder}</code> (or <code className={code}>.claude/skills/</code>{' '}
            inside one project). Other agents: add it where they keep skills or instructions.
          </Step>
          <Step n={3}>Ask for the job in plain words. The agent picks the skill up by itself.</Step>
        </ol>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="related-title">
          <FeedHeading
            id="related-title"
            action={
              <Link href={categoryHref} className="decoration-build underline underline-offset-4">
                Every {category.label.toLowerCase()} skill
              </Link>
            }
          >
            More free skills
          </FeedHeading>
          {related.map((s) => (
            <SkillRow key={s.slug} skill={s} />
          ))}
        </section>
      )}
    </FeedPage>
  );
}
