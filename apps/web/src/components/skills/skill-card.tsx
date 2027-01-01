import type { PublicSkill } from '@shimanto/types';
import { Card, Icon, accentBg, cn } from '@shimanto/ui';
import Image from 'next/image';
import Link from 'next/link';
import { AgentLogo } from './agent-logo';
import { CATEGORY_LOOK, agentLabel, categoryOf, downloadsLabel } from './meta';

/** One skill in the library: shelf, name, what it does, where it runs. Links to its page. */
export function SkillCard({ skill }: { skill: PublicSkill }) {
  const look = CATEGORY_LOOK[skill.category];
  return (
    <Card
      as="article"
      interactive
      className="group flex h-full flex-col overflow-hidden p-0 md:p-0"
    >
      {skill.cover && (
        <div className={cn('relative aspect-[16/9] overflow-hidden', accentBg[look.tone])}>
          <Image
            src={skill.cover.url}
            alt=""
            fill
            unoptimized
            sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col p-6 md:p-7">
        <div className="flex items-center justify-between gap-3">
          <p className="text-ink-soft inline-flex items-center gap-2 text-sm font-medium">
            <span
              aria-hidden="true"
              className={cn(
                'text-on-world grid size-8 place-items-center rounded-xl',
                accentBg[look.tone],
              )}
            >
              <Icon name={look.icon} className="size-4" />
            </span>
            {categoryOf(skill.category).label}
          </p>
          {skill.featured ? (
            <span className="bg-idea text-on-world rounded-pill px-2.5 py-0.5 text-xs font-semibold">
              Featured
            </span>
          ) : (
            <span className="text-ink-soft text-xs">{downloadsLabel(skill.downloads)}</span>
          )}
        </div>
        <h3 className="mt-5 text-xl leading-snug font-medium tracking-[-0.02em]">
          <Link href={`/skills/${skill.slug}`} className="after:absolute after:inset-0">
            {skill.name}
          </Link>
        </h3>
        <p className="text-ink-soft mt-2 leading-relaxed">{skill.summary}</p>
        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-6">
          {skill.agents.slice(0, 3).map((agent) => (
            <span
              key={agent}
              className="border-ink/15 text-ink-soft rounded-pill inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-xs"
            >
              <AgentLogo agent={agent} className="size-3.5" />
              {agentLabel(agent)}
            </span>
          ))}
          <span
            aria-hidden="true"
            className="ml-auto text-sm font-medium transition-transform group-hover:translate-x-1"
          >
            Get it free →
          </span>
        </div>
      </div>
    </Card>
  );
}
