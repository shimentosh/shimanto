import { SKILL_CATEGORIES, type SkillCategory } from '@shimanto/types';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { categoryOf } from '@/components/skills/meta';
import { SkillShelf } from '@/components/skills/skill-shelf';
import { categorySeo } from '@/content/skills-seo';
import { pageMetadata } from '@/lib/seo';
import { getSkills } from '@/lib/skills';

export const dynamicParams = false;
export const revalidate = 3600;

export function generateStaticParams() {
  return SKILL_CATEGORIES.map((c) => ({ category: c.id }));
}

type Props = { params: Promise<{ category: string }> };

const isCategory = (id: string): id is SkillCategory => SKILL_CATEGORIES.some((c) => c.id === id);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  if (!isCategory(category)) return {};
  const seo = categorySeo[category];
  const count = (await getSkills()).filter((s) => s.category === category).length;
  return {
    ...pageMetadata({
      title: seo.title,
      description: seo.intro,
      path: `/skills/category/${category}`,
    }),
    keywords: [...seo.keywords, 'claude code skills', 'ai skills', 'SKILL.md'],
    // An empty shelf isn't worth a search result yet.
    ...(count === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  if (!isCategory(category)) notFound();
  const seo = categorySeo[category];
  const all = await getSkills();
  const skills = all.filter((s) => s.category === category);
  const label = categoryOf(category).label;
  const path = `/skills/category/${category}`;
  return (
    <SkillShelf
      crumbs={[
        { label: 'Skills', href: '/skills' },
        { label, href: path },
      ]}
      eyebrow={`${skills.length > 0 ? `${skills.length} free ` : ''}${label.toLowerCase()} skill${skills.length === 1 ? '' : 's'} · Claude Code, Codex and more`}
      title={seo.h1}
      intro={seo.intro}
      skills={skills}
      all={all}
      path={path}
      name={seo.title}
      description={seo.intro}
      current={category}
    />
  );
}
