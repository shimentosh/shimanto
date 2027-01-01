import { SKILL_AGENTS, type SkillAgent } from '@shimanto/types';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AgentLogo } from '@/components/skills/agent-logo';
import { agentLabel } from '@/components/skills/meta';
import { SkillShelf } from '@/components/skills/skill-shelf';
import { agentSeo } from '@/content/skills-seo';
import { pageMetadata } from '@/lib/seo';
import { getSkills } from '@/lib/skills';

export const dynamicParams = false;
export const revalidate = 3600;

export function generateStaticParams() {
  return SKILL_AGENTS.map((a) => ({ agent: a.id }));
}

type Props = { params: Promise<{ agent: string }> };

const isAgent = (id: string): id is SkillAgent => SKILL_AGENTS.some((a) => a.id === id);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { agent } = await params;
  if (!isAgent(agent)) return {};
  const seo = agentSeo[agent];
  const count = (await getSkills()).filter((s) => s.agents.includes(agent)).length;
  return {
    ...pageMetadata({ title: seo.title, description: seo.intro, path: `/skills/for/${agent}` }),
    keywords: [
      `${agentLabel(agent).toLowerCase()} skills`,
      'agent skills',
      'SKILL.md',
      'free ai skills',
    ],
    ...(count === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function AgentPage({ params }: Props) {
  const { agent } = await params;
  if (!isAgent(agent)) notFound();
  const seo = agentSeo[agent];
  const all = await getSkills();
  const skills = all.filter((s) => s.agents.includes(agent));
  const path = `/skills/for/${agent}`;
  return (
    <SkillShelf
      crumbs={[
        { label: 'Skills', href: '/skills' },
        { label: agentLabel(agent), href: path },
      ]}
      eyebrow={
        <span className="inline-flex items-center gap-2">
          <AgentLogo agent={agent} className="size-5" />
          {skills.length > 0
            ? `${skills.length} free skills for ${agentLabel(agent)}`
            : agentLabel(agent)}
        </span>
      }
      title={seo.h1}
      intro={seo.intro}
      skills={skills}
      all={all}
      path={path}
      name={seo.title}
      description={seo.intro}
      current={agent}
      aside={
        <ol className="mt-8 grid max-w-3xl gap-3 sm:grid-cols-3">
          {seo.install.map((step, i) => (
            <li
              key={step}
              className="border-ink/10 rounded-card border p-4 text-sm leading-relaxed"
            >
              <span className="text-ink-soft block font-medium">Step {i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      }
    />
  );
}
