import { type PublicArticle, PublicArticleSchema } from '@shimanto/types';
import { type Entry, posts } from '@/content/catalog';
import { markdownBlocks } from './markdown';
import { getApiJson } from './server-api';

/** Cache tags the API refreshes when an article is published, edited or taken down. */
export const articleTags = (slug?: string) =>
  slug ? ['articles', `articles:${slug}`] : ['articles'];

/** Articles written in the admin or by a bot (the API). Never throws: no API, no articles. */
export async function getArticles(): Promise<PublicArticle[]> {
  const data = await getApiJson('/v1/articles', { tags: articleTags(), revalidate: 3600 });
  const parsed = PublicArticleSchema.array().safeParse(data);
  return parsed.success ? parsed.data : [];
}

/** An article in the shape the blog pages render. */
export function articleEntry(a: PublicArticle): Entry & { cover?: PublicArticle['cover'] } {
  return {
    slug: a.slug,
    title: a.title,
    summary: a.summary,
    category: a.category,
    publishedAt: a.publishedAt,
    updatedAt: a.updatedAt,
    body: markdownBlocks(a.body),
    tags: a.tags,
    featured: a.featured,
    cover: a.cover,
  };
}

/**
 * Every blog post: the ones in the site's code and the articles from the API, newest first. A post
 * in the code wins if both use the same slug.
 */
export async function getAllPosts(): Promise<Array<Entry & { cover?: PublicArticle['cover'] }>> {
  const taken = new Set(posts.map((p) => p.slug));
  const articles = (await getArticles()).filter((a) => !taken.has(a.slug)).map(articleEntry);
  return [...posts, ...articles].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
