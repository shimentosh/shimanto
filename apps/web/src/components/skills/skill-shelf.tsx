import { SKILL_AGENTS, SKILL_CATEGORIES, type PublicSkill } from '@shimanto/types';
import { Icon, accentBg, cn } from '@shimanto/ui';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { FeedBar, FeedEmpty, FeedIntro, FeedTabs } from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import type { Crumb } from '@/components/page/breadcrumbs';
import { JsonLd } from '@/components/page/json-ld';
import { absoluteUrl } from '@/lib/site';
import { AgentLogo } from './agent-logo';
import { CATEGORY_LOOK } from './meta';
import { SkillRow } from './skill-row';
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
              'rounded-pill inline-flex h-8 items-center gap-1.5 border px-3 text-[13px] font-medium transition-colors',
              current === a.id
                ? 'bg-ink text-canvas border-ink'
                : 'border-ink/15 hover:border-ink/40',
            )}
          >
            <AgentLogo agent={a.id} className="size-3.5" />
            {a.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The library's tabs: every skill, then each category, with its count. */
export function skillTabs(skills: PublicSkill[]) {
  return [
    { href: '/skills', label: 'All', count: skills.length },
    ...SKILL_CATEGORIES.map((c) => ({
      href: `/skills/category/${c.id}`,
      label: c.label,
      count: skills.filter((s) => s.category === c.id).length,
    })),
  ];
}

/**
 * A landing page for one shelf of the library (a category or an AI tool), in the feed layout:
 * the library's tabs, a search-friendly heading and intro, then one row per skill.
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
  const here = crumbs[crumbs.length - 1];
  return (
    <FeedPage
      source={`shelf:${path}`}
      bar={
        <FeedBar as="p" title={here?.label ?? 'Skills'} subtitle={eyebrow} back="/skills">
          <FeedTabs label="Skill categories" items={skillTabs(all)} current={path} />
        </FeedBar>
      }
    >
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
      <FeedIntro>
        <h1 className="text-[22px] leading-tight font-extrabold tracking-[-0.02em] text-balance">
          {title}
        </h1>
        <p className="text-ink-soft mt-1.5">{intro}</p>
        {aside}
        <AgentLinks current={current} className="mt-3" />
      </FeedIntro>

      {skills.length > 0 ? (
        <ul>
          {skills.map((skill) => (
            <li key={skill.slug}>
              <SkillRow skill={skill} />
            </li>
          ))}
        </ul>
      ) : (
        <FeedEmpty
          title="The first skills here are being made."
          body="Leave your name and email and they come to you the day they’re up."
        >
          <SubscribeForm
            source={`shelf:${path}`}
            cta="Tell me when"
            stacked
            className="mx-auto max-w-sm text-left"
          />
        </FeedEmpty>
      )}
    </FeedPage>
  );
}
