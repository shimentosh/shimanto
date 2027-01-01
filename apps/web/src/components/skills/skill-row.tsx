import type { PublicSkill } from '@shimanto/types';
import { FeedChips, FeedPicture, FeedRow, IconTile } from '@/components/feed/feed';
import { AgentLogo } from './agent-logo';
import { CATEGORY_LOOK, agentLabel, categoryOf, downloadsLabel } from './meta';

/** One skill in a list, laid out like a post: its shelf, name, what it does and where it runs. */
export function SkillRow({ skill }: { skill: PublicSkill }) {
  const look = CATEGORY_LOOK[skill.category];
  return (
    <FeedRow
      href={`/skills/${skill.slug}`}
      lead={<IconTile icon={look.icon} tone={look.tone} />}
      title={skill.name}
      meta={`${categoryOf(skill.category).label} skill · ${skill.featured ? 'Featured' : downloadsLabel(skill.downloads)}`}
      aside={<span className="text-build text-[13px] font-bold">Free</span>}
      text={skill.summary}
    >
      {skill.cover && <FeedPicture src={skill.cover.url} remote />}
      <FeedChips
        items={skill.agents.slice(0, 4).map((agent) => (
          <>
            <AgentLogo agent={agent} className="size-3.5" />
            {agentLabel(agent)}
          </>
        ))}
      />
    </FeedRow>
  );
}
