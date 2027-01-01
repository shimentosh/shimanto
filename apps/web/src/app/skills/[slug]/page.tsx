import { type PublicMedia, SKILL_PREVIEW_LINES, youtubeId } from '@shimanto/types';
import { Card, Container, Icon, accentBg, cn } from '@shimanto/ui';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/page/breadcrumbs';
import { InlineText } from '@/components/page/inline-text';
import { JsonLd } from '@/components/page/json-ld';
import { ScreenshotSlider } from '@/components/page/screenshot-slider';
import { Section, SectionTitle } from '@/components/page/section';
import { YouTubeLite } from '@/components/page/youtube-lite';
import { AgentLogo } from '@/components/skills/agent-logo';
import { CATEGORY_LOOK, agentLabel, categoryOf, downloadsLabel } from '@/components/skills/meta';
import { SkillCard } from '@/components/skills/skill-card';
import { SkillGet } from '@/components/skills/skill-get';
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
    <div className="text-ink-soft space-y-4 text-lg leading-relaxed">
      {blocks.map((block, i) => {
        const lines = block.split('\n').map((l) => l.trim());
        if (lines[0]?.startsWith('## ')) {
          return (
            <h2 key={i} className="text-ink pt-4 text-2xl font-medium tracking-[-0.02em]">
              {lines[0].slice(3)}
            </h2>
          );
        }
        if (lines.every((l) => /^[-*] /.test(l))) {
          return (
            <ul key={i} className="space-y-2">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-3">
                  <Icon name="check" className="text-ink mt-1 size-4" />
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
  const facts = [
    { label: 'Category', value: category.label, href: `/skills/category/${skill.category}` },
    { label: 'Format', value: skill.hasFile ? 'Skill folder (.zip)' : 'SKILL.md' },
    ...(skill.version ? [{ label: 'Version', value: `v${skill.version}` }] : []),
    ...(skill.lines > 0 ? [{ label: 'Length', value: `${skill.lines} lines` }] : []),
    { label: 'Downloads', value: downloadsLabel(skill.downloads) },
    ...(updated ? [{ label: 'Updated', value: updated }] : []),
    { label: 'Price', value: 'Free' },
  ];

  return (
    <main id="main">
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
      <section className="pt-28 pb-12 md:pt-36 md:pb-16 lg:pt-12">
        <Container>
          <Breadcrumbs
            items={[
              { label: 'Skills', href: '/skills' },
              { label: category.label, href: `/skills/category/${skill.category}` },
              { label: skill.name, href: `/skills/${skill.slug}` },
            ]}
          />
          <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-14">
            <div className="min-w-0">
              <p className="text-ink-soft flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium">
                <span className="inline-flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'text-on-world grid size-7 place-items-center rounded-lg',
                      accentBg[look.tone],
                    )}
                  >
                    <Icon name={look.icon} className="size-4" />
                  </span>
                  {category.label} skill
                </span>
                <span aria-hidden="true">·</span>
                <span>{downloadsLabel(skill.downloads)}</span>
                {skill.version && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>v{skill.version}</span>
                  </>
                )}
              </p>
              <h1 className="font-display mt-4 text-[clamp(36px,5vw,62px)] leading-[1.02] font-semibold tracking-[-0.035em] text-balance">
                {skill.name}
              </h1>
              <p className="text-ink mt-5 max-w-[58ch] text-xl leading-relaxed">{skill.summary}</p>
              <ul aria-label="Works with" className="mt-6 flex flex-wrap gap-2">
                {skill.agents.map((agent) => (
                  <li key={agent}>
                    <Link
                      href={`/skills/for/${agent}`}
                      className="border-ink/15 hover:border-ink/40 rounded-pill inline-flex items-center gap-1.5 border px-3 py-1 text-sm font-medium transition-colors"
                    >
                      <AgentLogo agent={agent} className="size-4" />
                      {agentLabel(agent)}
                    </Link>
                  </li>
                ))}
                {skill.tags.map((tag) => (
                  <li key={tag} className="text-ink-soft rounded-pill bg-ink/5 px-3 py-1 text-sm">
                    #{tag}
                  </li>
                ))}
              </ul>

              {skill.demoUrl && (
                <a
                  href={skill.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="press-soft rounded-pill mt-6 inline-flex items-center gap-2 px-5 py-2.5 font-medium"
                >
                  See a live example
                  <Icon name="external" className="size-4" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}

              {(shots.length > 0 || video) && (
                <div className="mt-10">
                  {shots.length > 0 ? (
                    <ScreenshotSlider shots={shots} video={video} unoptimized />
                  ) : (
                    <YouTubeLite
                      id={video!.id}
                      title={video!.title}
                      className="rounded-card overflow-hidden"
                    />
                  )}
                </div>
              )}

              {skill.description && (
                <div className="mt-10 max-w-[64ch]">
                  <Description text={skill.description} />
                </div>
              )}

              {skill.examples.length > 0 && (
                <div className="mt-12">
                  <h2 className="text-2xl font-medium tracking-[-0.02em]">See it in action</h2>
                  <ol className="mt-5 grid gap-5">
                    {skill.examples.map((example, i) => (
                      <li key={i} className="border-ink/10 rounded-card overflow-hidden border">
                        {example.title && (
                          <p className="border-ink/10 bg-ink/[0.03] border-b px-5 py-3 text-sm font-medium">
                            {example.title}
                          </p>
                        )}
                        <div className="grid md:grid-cols-2">
                          <div className="p-5">
                            <p className="text-ink-soft flex items-center gap-2 text-xs font-semibold tracking-wide uppercase">
                              <Icon name="chat" className="size-4" />
                              You ask
                            </p>
                            <p className="mt-2 leading-relaxed whitespace-pre-wrap">
                              {example.prompt}
                            </p>
                          </div>
                          <div className="border-ink/10 bg-build/10 border-t p-5 md:border-t-0 md:border-l">
                            <p className="text-ink-soft flex items-center gap-2 text-xs font-semibold tracking-wide uppercase">
                              <Icon name="spark" className="size-4" />
                              You get
                            </p>
                            <p className="mt-2 max-h-96 overflow-auto leading-relaxed whitespace-pre-wrap">
                              {example.result}
                            </p>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {skill.preview && (
                <div className="mt-12">
                  <h2 className="text-2xl font-medium tracking-[-0.02em]">Inside the skill</h2>
                  <div className="bg-night text-cream/90 rounded-card relative mt-5 overflow-hidden">
                    <p className="border-cream/10 text-cream/60 flex items-center gap-2 border-b px-5 py-3 font-mono text-xs">
                      <Icon name="file" className="size-4" />
                      {skill.hasFile ? `${skill.slug}/SKILL.md` : 'SKILL.md'}
                    </p>
                    <pre className="max-h-[440px] overflow-hidden px-5 py-4 font-mono text-[13px] leading-relaxed whitespace-pre-wrap">
                      {skill.preview}
                    </pre>
                    {more > 0 && (
                      <div className="from-night via-night/90 absolute inset-x-0 bottom-0 flex h-32 items-end bg-gradient-to-t to-transparent px-5 pb-5">
                        <p className="text-cream text-sm font-medium">
                          <Icon name="lock" className="mr-2 inline size-4 align-[-3px]" />
                          {more} more line{more === 1 ? '' : 's'} in the free download
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="mt-12">
                <h2 className="text-2xl font-medium tracking-[-0.02em]">How to use it</h2>
                <ol className="text-ink-soft mt-5 space-y-4 text-lg leading-relaxed">
                  <li className="flex gap-4">
                    <span className="bg-ink text-canvas grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold">
                      1
                    </span>
                    <span>Get the skill free with your email, then download it.</span>
                  </li>
                  <li className="flex gap-4">
                    <span className="bg-ink text-canvas grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold">
                      2
                    </span>
                    <span>
                      For Claude Code, put {skill.hasFile ? 'the unzipped folder' : 'SKILL.md'} in{' '}
                      <code className="bg-ink/5 text-ink rounded px-1.5 py-0.5 text-base">
                        {folder}
                      </code>{' '}
                      (or{' '}
                      <code className="bg-ink/5 text-ink rounded px-1.5 py-0.5 text-base">
                        .claude/skills/
                      </code>{' '}
                      inside one project). Other agents: add it where they keep skills or
                      instructions.
                    </span>
                  </li>
                  <li className="flex gap-4">
                    <span className="bg-ink text-canvas grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold">
                      3
                    </span>
                    <span>
                      Ask for the job in plain words. The agent picks the skill up by itself.
                    </span>
                  </li>
                </ol>
              </div>
            </div>

            <aside id="get" className="scroll-mt-28 lg:sticky lg:top-28 lg:self-start">
              <Card className="border-ink/10 border p-6 md:p-7">
                <p className="text-ink-soft text-sm font-medium">Free download</p>
                <h2 className="mt-2 text-2xl leading-tight font-medium tracking-[-0.02em]">
                  Get {skill.name}
                </h2>
                <p className="text-ink-soft mt-2 leading-relaxed">
                  Enter your email and the download link comes straight to your inbox. It unlocks
                  every skill in the library too.
                </p>
                <div className="mt-6">
                  <SkillGet slug={skill.slug} hasFile={skill.hasFile} />
                </div>
                {skill.requirements.length > 0 && (
                  <div className="border-ink/10 mt-6 border-t pt-5">
                    <p className="text-sm font-medium">What you need</p>
                    <ul className="text-ink-soft mt-3 space-y-2 text-sm">
                      {skill.requirements.map((item) => (
                        <li key={item} className="flex gap-2.5">
                          <Icon name="check" className="text-ink mt-0.5 size-4" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>

              <div className="border-ink/10 rounded-card mt-5 border p-6">
                <p className="text-sm font-medium">Works with</p>
                <ul className="mt-4 grid gap-2">
                  {skill.agents.map((agent) => (
                    <li key={agent}>
                      <Link
                        href={`/skills/for/${agent}`}
                        className="hover:bg-ink/5 -mx-2 flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors"
                      >
                        <span className="bg-ink/5 grid size-9 place-items-center rounded-lg">
                          <AgentLogo agent={agent} className="size-5" />
                        </span>
                        <span className="flex-1 font-medium">{agentLabel(agent)}</span>
                        <Icon name="arrowRight" className="text-ink-soft size-4" />
                      </Link>
                    </li>
                  ))}
                </ul>
                <dl className="border-ink/10 mt-5 grid gap-2.5 border-t pt-5 text-sm">
                  {facts.map((fact) => (
                    <div key={fact.label} className="flex justify-between gap-4">
                      <dt className="text-ink-soft">{fact.label}</dt>
                      <dd className="text-right font-medium">
                        {fact.href ? (
                          <Link href={fact.href} className="underline underline-offset-4">
                            {fact.value}
                          </Link>
                        ) : (
                          fact.value
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </aside>
          </div>
        </Container>
      </section>

      {related.length > 0 && (
        <Section className="pb-32 md:pb-40" labelledBy="related-title" divided>
          <SectionTitle id="related-title" eyebrow="Keep going" title="More free skills." />
          <p className="mt-4">
            <Link
              href={`/skills/category/${skill.category}`}
              className="inline-flex items-center gap-2 font-medium underline underline-offset-4"
            >
              Every {category.label.toLowerCase()} skill
              <Icon name="arrowRight" className="size-4" />
            </Link>
          </p>
          <ul className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {related.map((s) => (
              <li key={s.slug}>
                <SkillCard skill={s} />
              </li>
            ))}
          </ul>
        </Section>
      )}
    </main>
  );
}
