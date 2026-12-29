import { skillDownloadHref } from '@/lib/skill-access';
import { GatedDownload } from './gated-download';

/** The "get it" box on a skill's page. */
export function SkillGet({ slug, hasFile }: { slug: string; hasFile: boolean }) {
  return (
    <GatedDownload
      skill={slug}
      source={`skill:${slug}`}
      href={skillDownloadHref(slug)}
      label={`Download ${hasFile ? 'the zip' : 'SKILL.md'}`}
      cta="Email me the skill"
      autoStart
      stacked
    />
  );
}
