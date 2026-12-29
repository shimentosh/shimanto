import { type PublicSkill, PublicSkillSchema } from '@shimanto/types';
import { getApiJson } from './server-api';

/** Cache tags the API refreshes when a skill is published, edited or taken down (SkillsService). */
export const skillTags = (slug?: string) => (slug ? ['skills', `skills:${slug}`] : ['skills']);

const SLUG = /^[a-z0-9-]{1,120}$/;

/** Every published skill, featured first. Never throws: no API means an empty library. */
export async function getSkills(): Promise<PublicSkill[]> {
  const data = await getApiJson('/v1/skills', { tags: skillTags(), revalidate: 3600 });
  const parsed = PublicSkillSchema.array().safeParse(data);
  return parsed.success ? parsed.data : [];
}

export async function getSkill(slug: string): Promise<PublicSkill | undefined> {
  if (!SLUG.test(slug)) return undefined;
  const data = await getApiJson(`/v1/skills/${slug}`, { tags: skillTags(slug), revalidate: 3600 });
  const parsed = PublicSkillSchema.safeParse(data);
  return parsed.success ? parsed.data : undefined;
}
