import { SKILL_AGENTS, SKILL_CATEGORIES, type PublicSkill } from '@shimanto/types';
import { Container, Icon, accentBg, cn } from '@shimanto/ui';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Breadcrumbs, type Crumb } from '@/components/page/breadcrumbs';
import { JsonLd } from '@/components/page/json-ld';
import { Section } from '@/components/page/section';
import { absoluteUrl } from '@/lib/site';
import { AgentLogo } from './agent-logo';
import { CATEGORY_LOOK } from './meta';
import { SkillCard } from './skill-card';
import { SubscribeForm } from './subscribe-form';

/** Every category as a crawlable link with its count; the current one marked. */
export function CategoryLinks({
  skills,
  current,
  className,
}: {
  skills: PublicSkill[];
  current?: string;
  className?: string;
}) {
  return (
    <ul className={cn('grid gap-3 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {SKILL_CATEGORIES.map((c) => {
        const count = skills.filter((s) => s.category === c.id).length;
        const look = CATEGORY_LOOK[c.id];
        return (
          <li key={c.id}>
            <Link
              href={`/skills/category/${c.id}`}
              aria-current={current === c.id ? 'page' : undefined}
              className={cn(
                'group border-ink/10 rounded-card flex items-center gap-4 border p-4 transition-colors',
                current === c.id ? 'bg-ink/5 border-ink/30' : 'hover:border-ink/30',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'text-on-world grid size-10 shrink-0 place-items-center rounded-xl',
                  accentBg[look.tone],
                )}
              >
                <Icon name={look.icon} className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{c.label} skills</span>
                <span className="text-ink-soft block truncate text-sm">{c.blurb}</span>
              </span>
              <span className="text-ink-soft text-sm tabular-nums">
                {count > 0 ? count : 'Soon'}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** The AI tools, as links to their pages. */
export function AgentLinks({ current, className }: { current?: string; className?: string }) {
  return (
    <ul className={cn('flex flex-wrap gap-2', className)}>
      {SKILL_AGENTS.map((a) => (
        <li key={a.id}>
          <Link
            href={`/skills/for/${a.id}`}
            aria-current={current === a.id ? 'page' : undefined}
            className={cn(
              'rounded-pill inline-flex items-center gap-2 border px-4 py-2 text-sm font-medium transition-colors',
              current === a.id
                ? 'bg-ink text-canvas border-ink'
                : 'border-ink/15 hover:border-ink/40',
            )}
          >
            <AgentLogo agent={a.id} />
            {a.label} skills
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * A landing page for one shelf of the library (a category or an AI tool): a search-friendly
 * heading and intro, the skills on it, the other shelves, and the email box.
 */
export function SkillShelf({
  crumbs,
  eyebrow,
  title,
  intro,
  skills,
  all,
  path,
  name,
  description,
  aside,
  current,
}: {
  crumbs: Crumb[];
  eyebrow: ReactNode;
  title: string;
  intro: string;
  /** The skills on this shelf. */
  skills: PublicSkill[];
  /** Every published skill, for the counts. */
  all: PublicSkill[];
  path: string;
  name: string;
  description: string;
  aside?: ReactNode;
  current?: string;
}) {
  return (
    <main id="main">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name,
          description,
          url: absoluteUrl(path),
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: skills.length,
            itemListElement: skills.map((s, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              url: absoluteUrl(`/skills/${s.slug}`),
              name: s.name,
            })),
          },
        }}
      />
      <section className="pt-28 pb-10 md:pt-36 md:pb-14 lg:pt-12">
        <Container>
          <Breadcrumbs items={crumbs} />
          <p className="text-ink-soft mt-10 text-sm font-medium">{eyebrow}</p>
          <h1 className="font-display mt-4 max-w-[20ch] text-[clamp(36px,5vw,62px)] leading-[1.02] font-semibold tracking-[-0.035em] text-balance">
            {title}
          </h1>
          <p className="text-ink-soft mt-5 max-w-[60ch] text-lg leading-relaxed md:text-xl">
            {intro}
          </p>
          {aside}
        </Container>
      </section>

      <Section>
        {skills.length > 0 ? (
          <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {skills.map((skill) => (
              <li key={skill.slug}>
                <SkillCard skill={skill} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="border-ink/15 rounded-card border border-dashed p-8 md:p-12">
            <p className="text-ink-soft text-sm font-medium">Coming soon</p>
            <p className="mt-3 max-w-[30ch] text-2xl leading-tight font-medium tracking-[-0.03em]">
              The first skills here are being made.
            </p>
            <p className="text-ink-soft mt-3 max-w-[52ch]">
              Leave your name and email and they come to you the day they’re up.
            </p>
            <SubscribeForm source={`shelf:${path}`} cta="Tell me when" className="mt-6 max-w-xl" />
          </div>
        )}
      </Section>

      {skills.length > 0 && (
        <Section>
          <div className="bg-night text-cream rounded-card grid gap-8 p-8 md:grid-cols-[1fr_1.1fr] md:items-center md:p-12">
            <div>
              <p className="text-cream/70 text-sm font-medium">Free, by email</p>
              <h2 className="font-display mt-3 text-[clamp(26px,3vw,38px)] leading-[1.05] font-semibold tracking-[-0.03em]">
                Get every skill here, and the next ones first.
              </h2>
            </div>
            <SubscribeForm source={`shelf:${path}`} cta="Unlock the library" tone="dark" />
          </div>
        </Section>
      )}

      <Section className="pb-32 md:pb-40" divided labelledBy="shelves-title">
        <h2 id="shelves-title" className="text-2xl font-medium tracking-[-0.02em]">
          Browse by category
        </h2>
        <CategoryLinks skills={all} current={current} className="mt-6" />
        <h2 className="mt-12 text-2xl font-medium tracking-[-0.02em]">Browse by AI tool</h2>
        <AgentLinks current={current} className="mt-6" />
        <p className="mt-10">
          <Link
            href="/skills"
            className="inline-flex items-center gap-2 font-medium underline underline-offset-4"
          >
            <Icon name="arrowLeft" className="size-4" />
            The whole library
          </Link>
        </p>
      </Section>
    </main>
  );
}
