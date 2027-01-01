import { categoryOf } from '@/components/skills/meta';
import { caseStudyReports } from '@/content/case-study-report';
import { publishingOsCovers } from '@/content/publishing-os';
import { priceLabel, tools } from '@/content/tools';
import { getAllPosts } from './articles';
import { getSkills } from './skills';
import { getUpdates } from './updates';

export {
  KIND_LABEL,
  type TimelineEntry,
  type TimelineKind,
  type TimelinePicture,
} from './timeline-kinds';
import type { TimelineEntry } from './timeline-kinds';

const host = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
};

const media = (
  m:
    | { url: string; alt: string | null; width: number | null; height: number | null }
    | null
    | undefined,
  alt: string,
) =>
  m
    ? {
        src: m.url,
        alt: m.alt ?? alt,
        width: m.width ?? 1200,
        height: m.height ?? 630,
        remote: true,
      }
    : undefined;

/**
 * Everything on the site in one list, newest first, each with the date it happened: the short
 * posts and threads, blog articles, AI skills, tools (dated by their first push) and case
 * studies (playbooks have their own page). Pinned posts come first.
 */
export async function getTimeline(): Promise<TimelineEntry[]> {
  const [updates, posts, skills] = await Promise.all([getUpdates(), getAllPosts(), getSkills()]);
  const entries: TimelineEntry[] = [
    ...updates.map((u): TimelineEntry => ({
      id: `update:${u.id}`,
      kind: 'update',
      date: u.publishedAt,
      pinned: u.pinned,
      text: u.body,
      href: `/posts/${u.id}`,
      picture: media(u.image, 'Picture for a post'),
      link: u.link ? { href: u.link, label: u.linkLabel || host(u.link) } : undefined,
      thread: u.thread,
    })),
    ...posts.map((p): TimelineEntry => {
      const cover = publishingOsCovers[p.slug];
      return {
        id: `article:${p.slug}`,
        kind: 'article',
        date: p.publishedAt,
        title: p.title,
        text: p.summary,
        meta: p.category,
        href: `/blog/${p.slug}`,
        picture: cover ?? media(p.cover, p.title),
      };
    }),
    ...skills.flatMap((s): TimelineEntry[] =>
      s.publishedAt
        ? [
            {
              id: `skill:${s.slug}`,
              kind: 'skill',
              date: s.publishedAt,
              title: s.name,
              text: s.summary,
              meta: `${categoryOf(s.category).label} skill · Free`,
              href: `/skills/${s.slug}`,
              picture: media(s.cover, s.name),
            },
          ]
        : [],
    ),
    ...tools.flatMap((t): TimelineEntry[] =>
      t.publishedAt
        ? [
            {
              id: `tool:${t.slug}`,
              kind: 'tool',
              date: t.publishedAt,
              title: t.name,
              text: t.tagline,
              meta: `${t.kind} · ${priceLabel(t)}`,
              href: `/tools/${t.slug}`,
              picture: t.screenshots[0] ?? t.logo,
            },
          ]
        : [],
    ),
    ...caseStudyReports.map((r): TimelineEntry => ({
      id: `case:${r.slug}`,
      kind: 'case',
      date: r.publishedAt,
      title: r.title,
      text: r.summary,
      meta: r.kindLabel,
      href: `/case-studies/${r.slug}`,
      picture: r.cover,
    })),
  ];
  return entries.sort(
    (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.date.localeCompare(a.date),
  );
}
