import { z } from 'zod';
import { PublicMediaSchema } from './commerce.js';

// ───────────── Updates: short posts on the site's timeline ─────────────

/** Longest update, in characters: room for a few short paragraphs. */
export const UPDATE_MAX_LENGTH = 2000;

export const UpdateStatusSchema = z.enum(['DRAFT', 'PUBLISHED']);
export type UpdateStatus = z.infer<typeof UpdateStatusSchema>;

/** The fields of an update, with no defaults, so a partial edit never resets anything. */
const UpdateFields = z.object({
  /** The post itself. Plain text; line breaks and links show as written. */
  body: z.string().trim().min(1).max(UPDATE_MAX_LENGTH),
  /** One link the post points to, shown as a card under it (a tool, a video, a launch). */
  link: z.url().max(500).nullish(),
  /** The card's title for the link; without one the card shows the link's address. */
  linkLabel: z.string().trim().max(120).nullish(),
  /** A public image from the media library, shown under the text. */
  imageId: z.string().nullish(),
  /** Pinned posts sit at the top of the timeline. */
  pinned: z.boolean(),
  status: UpdateStatusSchema,
  /** When it happened. Leave out for now; set a past date to log something already done. */
  publishedAt: z.iso.datetime({ offset: true }).nullish(),
  /**
   * Makes this a reply in a thread: the id of the thread's first post. Parts show in the order
   * they were added, under the first post, like a thread on X.
   */
  parentId: z.string().nullish(),
});

export const UpdateInputSchema = UpdateFields.extend({
  pinned: z.boolean().default(false),
  status: UpdateStatusSchema.default('PUBLISHED'),
});
export type UpdateInput = z.output<typeof UpdateInputSchema>;

export const UpdateEditSchema = UpdateFields.omit({ parentId: true }).partial();
export type UpdateEdit = z.output<typeof UpdateEditSchema>;

/** One post of a thread (the first post carries the rest in `thread`). */
export const PublicUpdatePartSchema = z.object({
  id: z.string(),
  body: z.string(),
  link: z.string().nullable(),
  linkLabel: z.string().nullable(),
  image: PublicMediaSchema.nullable(),
  publishedAt: z.string(),
});
export type PublicUpdatePart = z.infer<typeof PublicUpdatePartSchema>;

export const PublicUpdateSchema = PublicUpdatePartSchema.extend({
  pinned: z.boolean(),
  /** The rest of the thread, in order; empty for a single post. */
  thread: z.array(PublicUpdatePartSchema),
});
export type PublicUpdate = z.infer<typeof PublicUpdateSchema>;

export const AdminUpdateSchema = PublicUpdatePartSchema.extend({
  pinned: z.boolean(),
  status: UpdateStatusSchema,
  publishedAt: z.string().nullable(),
  /** Set on a reply: the thread's first post. */
  parentId: z.string().nullable(),
  /** How many replies a thread's first post has. */
  replies: z.number().int(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminUpdate = z.infer<typeof AdminUpdateSchema>;

// ───────────── Articles: blog posts written in the admin or by a bot ─────────────

/** The blog's categories; each has its own colour and icon on the site. */
export const BLOG_CATEGORIES = [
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
export const BlogCategorySchema = z.enum(BLOG_CATEGORIES);

export const ArticleStatusSchema = z.enum(['DRAFT', 'PUBLISHED']);
export type ArticleStatus = z.infer<typeof ArticleStatusSchema>;

const ArticleFields = z.object({
  slug: z
    .string()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Lowercase letters, numbers and dashes'),
  title: z.string().trim().min(1).max(160),
  /** One or two lines under the title, in lists and search results. */
  summary: z.string().trim().min(1).max(320),
  /**
   * The article in light markdown: paragraphs, "## " and "### " headings, "- " and "1. " lists,
   * "> " quotes, ``` code blocks, **bold**, *italic* and [links](https://…).
   */
  body: z.string().trim().min(1).max(100_000),
  category: BlogCategorySchema,
  tags: z.array(z.string().trim().min(1).max(40)).max(12),
  /** A public image from the media library: the share picture. */
  coverId: z.string().nullish(),
  featured: z.boolean(),
  status: ArticleStatusSchema,
  /** When it was published; a past date places it there in the blog and the timeline. */
  publishedAt: z.iso.datetime({ offset: true }).nullish(),
});

export const ArticleInputSchema = ArticleFields.extend({
  tags: ArticleFields.shape.tags.default([]),
  featured: z.boolean().default(false),
  status: ArticleStatusSchema.default('DRAFT'),
});
export type ArticleInput = z.output<typeof ArticleInputSchema>;

export const ArticleEditSchema = ArticleFields.partial();
export type ArticleEdit = z.output<typeof ArticleEditSchema>;

export const PublicArticleSchema = z.object({
  slug: z.string(),
  title: z.string(),
  summary: z.string(),
  body: z.string(),
  category: BlogCategorySchema,
  tags: z.array(z.string()),
  cover: PublicMediaSchema.nullable(),
  featured: z.boolean(),
  publishedAt: z.string(),
  updatedAt: z.string(),
});
export type PublicArticle = z.infer<typeof PublicArticleSchema>;

export const AdminArticleSchema = PublicArticleSchema.extend({
  id: z.string(),
  status: ArticleStatusSchema,
  publishedAt: z.string().nullable(),
  createdAt: z.string(),
});
export type AdminArticle = z.infer<typeof AdminArticleSchema>;
