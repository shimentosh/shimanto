import type { MetadataRoute } from 'next';
import { caseStudyReports } from '@/content/case-study-report';
import { experiments, playbooks, posts, ventures } from '@/content/catalog';
import { tools } from '@/content/tools';
import { absoluteUrl } from '@/lib/site';
import { getArticles } from '@/lib/articles';
import { getSkills } from '@/lib/skills';
import { getStoreProducts } from '@/lib/store';

/** Lists store products from the API, which the Docker build can't reach: rebuilt hourly. */
export const revalidate = 3600;

const staticRoutes = [
  '/',
  '/about',
  '/work',
  '/products',
  '/tools',
  '/blog',
  '/case-studies',
  '/playbooks',
  '/resources',
  '/experiments',
  '/creative',
  '/social',
  '/links',
  '/lab',
  '/skills',
  '/exploring',
  '/personal',
  '/featured',
  '/collaborate',
  '/content-os',
  '/content-os/examples',
  '/content-os/features',
  '/content-os/guides',
  '/content-os/start',
  '/content-os/bn',
  '/content-os/bn/examples',
  '/content-os/bn/features',
  '/content-os/bn/guides',
  '/content-os/bn/start',
  '/legal/privacy',
  '/legal/terms',
  '/legal/refund',
];

/** English sitemap. Phase 7 splits it per locale and adds hreflang alternates. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = (await getStoreProducts()).filter((p) => p.status !== 'sample');
  const skills = await getSkills();
  const taken = new Set(posts.map((p) => p.slug));
  const articles = (await getArticles()).filter((a) => !taken.has(a.slug));
  return [
    ...staticRoutes.map((path) => ({ url: absoluteUrl(path) })),
    ...ventures.map((v) => ({ url: absoluteUrl(`/work/${v.slug}`) })),
    ...tools.map((t) => ({ url: absoluteUrl(`/tools/${t.slug}`) })),
    ...products.map((p) => ({ url: absoluteUrl(`/products/${p.slug}`) })),
    ...skills.map((s) => ({ url: absoluteUrl(`/skills/${s.slug}`), lastModified: s.updatedAt })),
    // Shelves with something on them; empty ones are noindex until their first skill.
    ...[...new Set(skills.map((s) => s.category))].map((c) => ({
      url: absoluteUrl(`/skills/category/${c}`),
    })),
    ...[...new Set(skills.flatMap((s) => s.agents))].map((a) => ({
      url: absoluteUrl(`/skills/for/${a}`),
    })),
    ...posts.map((p) => ({
      url: absoluteUrl(`/blog/${p.slug}`),
      lastModified: p.updatedAt ?? p.publishedAt,
    })),
    ...articles.map((a) => ({ url: absoluteUrl(`/blog/${a.slug}`), lastModified: a.updatedAt })),
    ...playbooks.map((p) => ({
      url: absoluteUrl(`/playbooks/${p.slug}`),
      lastModified: p.updatedAt ?? p.publishedAt,
    })),
    ...caseStudyReports.map((r) => ({
      url: absoluteUrl(`/case-studies/${r.slug}`),
      lastModified: r.updatedAt ?? r.publishedAt,
    })),
    ...experiments.map((e) => ({
      url: absoluteUrl(`/experiments/${e.slug}`),
      lastModified: e.updatedAt ?? e.publishedAt,
    })),
  ];
}
