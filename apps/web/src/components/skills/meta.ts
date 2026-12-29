import {
  SKILL_AGENTS,
  SKILL_CATEGORIES,
  type SkillAgent,
  type SkillCategory,
} from '@shimanto/types';
import type { Accent, IconName } from '@shimanto/ui';

/** Each shelf's colour and icon, so the library reads at a glance. */
export const CATEGORY_LOOK: Record<SkillCategory, { tone: Accent; icon: IconName }> = {
  content: { tone: 'create', icon: 'layers' },
  video: { tone: 'spark', icon: 'video' },
  marketing: { tone: 'spark', icon: 'megaphone' },
  seo: { tone: 'signal', icon: 'search' },
  design: { tone: 'create', icon: 'palette' },
  writing: { tone: 'idea', icon: 'pen' },
  development: { tone: 'build', icon: 'code' },
  automation: { tone: 'signal', icon: 'repeat' },
  business: { tone: 'build', icon: 'briefcase' },
  research: { tone: 'idea', icon: 'compass' },
  productivity: { tone: 'build', icon: 'check' },
};

const categoryById = new Map(SKILL_CATEGORIES.map((c) => [c.id as SkillCategory, c]));
const agentById = new Map(SKILL_AGENTS.map((a) => [a.id as SkillAgent, a.label]));

export const categoryOf = (id: SkillCategory) => categoryById.get(id)!;
export const agentLabel = (id: SkillAgent) => agentById.get(id) ?? id;

export const downloadsLabel = (n: number) =>
  n === 0 ? 'New' : `${n.toLocaleString('en-US')} download${n === 1 ? '' : 's'}`;
