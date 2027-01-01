import { z } from 'zod';
import { DANGER, READ, type Register, WRITE, run } from '../helpers.js';

/** The blog's categories. Mirrors BLOG_CATEGORIES in @shimanto/types (the API checks it). */
const CATEGORIES = [
  'Founder notes',
  'Business',
  'Marketing',
  'Technology',
  'AI',
  'Automation',
  'Product building',
  'Lessons',
  'Ideas',
  'Research',
] as const;

interface ArticleRow {
  id: string;
  slug: string;
  title: string;
  status: string;
  publishedAt: string | null;
}

const ref = z.string().describe('Article id or slug');

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);

const fields = {
  title: z.string().min(1).max(160),
  summary: z.string().min(1).max(320).describe('One or two lines under the title and in search'),
  body: z
    .string()
    .min(1)
    .max(100_000)
    .describe(
      'The article in light markdown: paragraphs, "## " and "### " headings, "- " and "1. " lists, "> " quotes, ``` code blocks, **bold**, *italic*, [links](https://…). No "# " title: the title is shown above it.',
    ),
  category: z.enum(CATEGORIES),
  tags: z.array(z.string().min(1).max(40)).max(12).optional(),
  featured: z.boolean().optional(),
  publishedAt: z
    .string()
    .datetime({ offset: true })
    .optional()
    .describe('A past date to place it there; leave out for now'),
};

/**
 * Blog articles at shimanto.xyz/blog, written by an AI or the owner. They show in the blog and on
 * the home timeline, each with its date.
 */
export const registerArticles: Register = (server, { api, siteUrl }) => {
  const brief = (a: ArticleRow) => ({
    id: a.id,
    slug: a.slug,
    title: a.title,
    status: a.status,
    publishedAt: a.publishedAt,
    url: `${siteUrl}/blog/${a.slug}`,
  });

  server.registerTool(
    'list_articles',
    {
      title: 'List blog articles',
      description:
        'Blog articles kept in the store (drafts too). The site’s older posts live in its code and are not listed here.',
      inputSchema: { status: z.enum(['DRAFT', 'PUBLISHED']).optional() },
      annotations: READ,
    },
    (query) => run(async () => (await api.get<ArticleRow[]>('/admin/articles', query)).map(brief)),
  );

  server.registerTool(
    'get_article',
    {
      title: 'Read a blog article',
      description: 'The whole article, body included.',
      inputSchema: { article: ref },
      annotations: READ,
    },
    ({ article }) => run(() => api.get(`/admin/articles/${encodeURIComponent(article)}`)),
  );

  server.registerTool(
    'write_article',
    {
      title: 'Write a blog article',
      description:
        'Adds an article to the blog at shimanto.xyz/blog. Saved as a draft unless `publish` is true; published, it is live at once in the blog and on the home timeline. Write in a plain, useful voice; never invent numbers, results or quotes. Add a cover picture with `cover`.',
      inputSchema: {
        ...fields,
        slug: z
          .string()
          .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
          .optional()
          .describe('URL name; made from the title when left out'),
        publish: z.boolean().optional().describe('Publish now (default: save as a draft)'),
        cover: z
          .string()
          .optional()
          .describe('Cover/share picture: absolute file path or http(s) URL (PNG, JPEG, WebP)'),
        coverAlt: z.string().max(200).optional(),
      },
      annotations: WRITE,
    },
    ({ publish, cover, coverAlt, slug, ...input }) =>
      run(async () => {
        const media = cover
          ? await api.upload<{ id: string }>('/admin/media', cover, {
              alt: coverAlt ?? `Cover for “${input.title}”`,
              visibility: 'public',
            })
          : null;
        const created = await api.post<ArticleRow>('/admin/articles', {
          ...input,
          slug: slug ?? slugify(input.title),
          coverId: media?.id,
          status: publish ? 'PUBLISHED' : 'DRAFT',
        });
        return {
          article: brief(created),
          ...(publish
            ? {}
            : { next: 'Check it, then publish with edit_article status PUBLISHED.' }),
        };
      }),
  );

  server.registerTool(
    'edit_article',
    {
      title: 'Edit a blog article',
      description:
        'Changes only what you pass. status PUBLISHED publishes a draft; DRAFT takes it off the site. A new `cover` replaces the picture.',
      inputSchema: {
        article: ref,
        ...Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.optional()])),
        slug: z
          .string()
          .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
          .optional(),
        status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
        cover: z.string().optional().describe('New cover: absolute file path or http(s) URL'),
        coverAlt: z.string().max(200).optional(),
      },
      annotations: WRITE,
    },
    ({ article, cover, coverAlt, ...input }) =>
      run(async () => {
        const media = cover
          ? await api.upload<{ id: string }>('/admin/media', cover, {
              alt: coverAlt ?? 'Article cover',
              visibility: 'public',
            })
          : null;
        return brief(
          await api.patch<ArticleRow>(`/admin/articles/${encodeURIComponent(String(article))}`, {
            ...input,
            ...(media ? { coverId: media.id } : {}),
          }),
        );
      }),
  );

  server.registerTool(
    'delete_article',
    {
      title: 'Delete a blog article',
      description: 'Removes the article for good. Can’t be undone: set it to DRAFT to hide it.',
      inputSchema: { article: ref },
      annotations: DANGER,
    },
    ({ article }) =>
      run(async () => {
        await api.delete(`/admin/articles/${encodeURIComponent(article)}`);
        return { deleted: article };
      }),
  );
};
