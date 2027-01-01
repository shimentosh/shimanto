import { z } from 'zod';
import { PublicMediaSchema, SlugSchema, youtubeId } from './commerce.js';
import { LocaleSchema } from './enums.js';

// ───────────── Skills library ─────────────

/**
 * The shelves of the skills library at /skills, in the order the page shows them. A fixed list,
 * so the page stays tidy and every skill (also one an AI uploads through the MCP) lands on one.
 */
export const SKILL_CATEGORIES = [
  { id: 'content', label: 'Content', blurb: 'Posts, carousels, captions and calendars' },
  { id: 'video', label: 'Video', blurb: 'Scripts, edits, reels and YouTube' },
  { id: 'marketing', label: 'Marketing', blurb: 'Ads, funnels, launches and email' },
  { id: 'seo', label: 'SEO', blurb: 'Keywords, articles, audits and links' },
  { id: 'design', label: 'Design', blurb: 'Brand kits, layouts and visuals' },
  { id: 'writing', label: 'Writing', blurb: 'Copy, docs, scripts and editing' },
  { id: 'development', label: 'Development', blurb: 'Code, reviews, tests and deploys' },
  { id: 'automation', label: 'Automation', blurb: 'Workflows, agents and integrations' },
  { id: 'business', label: 'Business', blurb: 'Sales, clients, finance and ops' },
  { id: 'research', label: 'Research', blurb: 'Market, competitors and data' },
  { id: 'productivity', label: 'Productivity', blurb: 'Planning, notes and daily work' },
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number]['id'];
export const SkillCategorySchema = z.enum(
  SKILL_CATEGORIES.map((c) => c.id) as [SkillCategory, ...SkillCategory[]],
);

/** The AI tools a skill runs in. */
export const SKILL_AGENTS = [
  { id: 'claude-code', label: 'Claude Code' },
  { id: 'claude', label: 'Claude app' },
  { id: 'codex', label: 'Codex' },
  { id: 'gemini', label: 'Gemini CLI' },
  { id: 'cursor', label: 'Cursor' },
] as const;
export type SkillAgent = (typeof SKILL_AGENTS)[number]['id'];
export const SkillAgentSchema = z.enum(
  SKILL_AGENTS.map((a) => a.id) as [SkillAgent, ...SkillAgent[]],
);

export const SkillStatusSchema = z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']);
export type SkillStatus = z.infer<typeof SkillStatusSchema>;

/** A worked example on a skill's page: what you ask the agent, and what you get back. */
export const SkillExampleSchema = z.object({
  /** Optional label, e.g. "A LinkedIn carousel". */
  title: z.string().trim().max(120).nullish(),
  prompt: z.string().trim().min(1).max(4000),
  result: z.string().trim().min(1).max(12_000),
});
export type SkillExample = z.infer<typeof SkillExampleSchema>;

/** A skill as the public site shows it. The download itself needs a subscriber's access. */
export const PublicSkillSchema = z.object({
  slug: z.string(),
  name: z.string(),
  summary: z.string(),
  description: z.string().nullable(),
  category: SkillCategorySchema,
  tags: z.array(z.string()),
  agents: z.array(SkillAgentSchema),
  /** The start of SKILL.md, shown on the skill's page. The whole file comes with the download. */
  preview: z.string().nullable(),
  /** How many lines the whole SKILL.md has (0 when the skill is only a zip). */
  lines: z.number().int(),
  /** Whether a zip is attached (multi-file skills); otherwise the download is SKILL.md. */
  hasFile: z.boolean(),
  version: z.string().nullable(),
  /** On the card and at the top of the page. */
  cover: PublicMediaSchema.nullable(),
  /** Screenshots, in order. */
  gallery: z.array(PublicMediaSchema),
  /** A YouTube demo video. */
  videoUrl: z.string().nullable(),
  /** A link to a live example of what it makes. */
  demoUrl: z.string().nullable(),
  examples: z.array(SkillExampleSchema),
  /** What you need to use it. */
  requirements: z.array(z.string()),
  featured: z.boolean(),
  downloads: z.number().int(),
  publishedAt: z.string().nullable(),
  updatedAt: z.string(),
});
export type PublicSkill = z.infer<typeof PublicSkillSchema>;

/** How much of SKILL.md the public page shows before the email gate. */
export const SKILL_PREVIEW_LINES = 18;

export const AdminSkillSchema = PublicSkillSchema.extend({
  id: z.string(),
  /** The whole SKILL.md. */
  content: z.string().nullable(),
  status: SkillStatusSchema,
  file: z.object({ id: z.string(), filename: z.string(), size: z.number().int() }).nullable(),
  createdAt: z.string(),
});
export type AdminSkill = z.infer<typeof AdminSkillSchema>;

const tag = z.string().trim().min(1).max(40);
const webUrl = z.url({ protocol: /^https?$/ }).max(300);

/** Paths under /skills the site uses itself, so no skill can take them. */
const RESERVED_SKILL_SLUGS = ['access', 'unsubscribe', 'category', 'for'];

/** The fields of a skill, without defaults (so an update only changes what it sends). */
const SkillFields = z.object({
  slug: SlugSchema.refine((slug) => !RESERVED_SKILL_SLUGS.includes(slug), {
    message: 'This slug is a page on the site already',
  }),
  name: z.string().trim().min(1).max(120),
  summary: z.string().trim().min(1).max(280),
  description: z.string().trim().max(20_000).nullish(),
  category: SkillCategorySchema,
  tags: z.array(tag).max(12),
  agents: z.array(SkillAgentSchema).max(5),
  /** The SKILL.md itself. A skill needs this, an attached zip (`fileId`), or both. */
  content: z.string().max(200_000).nullish(),
  /** A private file from Admin → Files (a zip with SKILL.md and its scripts). */
  fileId: z.string().nullish(),
  version: z.string().trim().max(40).nullish(),
  /** A public image (Admin → Media, or the MCP's upload_skill_image) for the card and the page. */
  coverId: z.string().nullish(),
  /** Public images for the page's screenshots, in order. Replaces the whole set. */
  galleryIds: z.array(z.string()).max(12),
  videoUrl: webUrl.refine((v) => youtubeId(v) !== null, 'a YouTube video link').nullish(),
  demoUrl: webUrl.nullish(),
  examples: z.array(SkillExampleSchema).max(6),
  requirements: z.array(z.string().trim().min(1).max(160)).max(12),
  featured: z.boolean(),
});

export const SkillInputSchema = SkillFields.extend({
  tags: SkillFields.shape.tags.default([]),
  agents: SkillFields.shape.agents.default(['claude-code']),
  featured: SkillFields.shape.featured.default(false),
  galleryIds: SkillFields.shape.galleryIds.default([]),
  examples: SkillFields.shape.examples.default([]),
  requirements: SkillFields.shape.requirements.default([]),
});
export type SkillInput = z.infer<typeof SkillInputSchema>;

/** A partial change: fields left out stay as they are. */
export const SkillUpdateSchema = SkillFields.partial();
export type SkillUpdate = z.infer<typeof SkillUpdateSchema>;

/** What a download gives back: a short-lived link to the zip, or the SKILL.md text. */
export const SkillDownloadSchema = z.union([
  z.object({ kind: z.literal('url'), url: z.string() }),
  z.object({ kind: z.literal('markdown'), filename: z.string(), content: z.string() }),
]);
export type SkillDownload = z.infer<typeof SkillDownloadSchema>;

// ───────────── Email subscribers ─────────────

export const SubscriberStatusSchema = z.enum(['PENDING', 'CONFIRMED', 'UNSUBSCRIBED']);
export type SubscriberStatus = z.infer<typeof SubscriberStatusSchema>;

/** The email box on the site: one field, plus what they came for and where from. */
export const SubscribeInputSchema = z.object({
  /** What to call them: always asked, with the email. */
  name: z.string().trim().min(1, 'Enter your name').max(100),
  email: z.email().max(254),
  /** The skill they asked for: it is delivered in the email. */
  skill: SlugSchema.optional(),
  /** Or the free tool they asked for (a /tools page): the email links to its download. */
  tool: SlugSchema.optional(),
  locale: LocaleSchema.default('en'),
  /** Page path the form was submitted from. */
  source: z.string().max(300).optional(),
  utm: z.record(z.string().max(40), z.string().max(200)).optional(),
  /** Honeypot: people never see it, bots fill it in. */
  website: z.string().max(500).optional(),
});
export type SubscribeInput = z.infer<typeof SubscribeInputSchema>;

/** A token from a subscriber's email link (or the site's cookie, which holds the same token). */
export const SubscriberTokenInputSchema = z.object({ token: z.string().min(20).max(200) });

export const SubscriberAccessSchema = z.object({
  email: z.string(),
  status: SubscriberStatusSchema,
  /**
   * Whether this email may download the free skills and tools: a confirmed subscriber, or anyone
   * with a verified account on the site (they're the same person, one email).
   */
  access: z.boolean(),
});
export type SubscriberAccess = z.infer<typeof SubscriberAccessSchema>;

/** A signed-in account's library access: the token the site keeps in its cookie. */
export const AccountAccessSchema = SubscriberAccessSchema.extend({ token: z.string() });
export type AccountAccess = z.infer<typeof AccountAccessSchema>;

export const AdminSubscriberSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string().nullable(),
  status: SubscriberStatusSchema,
  source: z.string().nullable(),
  /** The skill they first came for. */
  firstSkill: z.string().nullable(),
  utm: z.record(z.string(), z.string()).nullable(),
  locale: LocaleSchema,
  downloads: z.number().int(),
  /** Whether this email has an account on the site (same email; signing in links the two). */
  account: z.boolean(),
  /** Whether this email has also bought (or ordered free) from the store. */
  customer: z.boolean(),
  confirmedAt: z.string().nullable(),
  unsubscribedAt: z.string().nullable(),
  createdAt: z.string(),
});
export type AdminSubscriber = z.infer<typeof AdminSubscriberSchema>;

export const SubscriberStatsSchema = z.object({
  total: z.number().int(),
  confirmed: z.number().int(),
  pending: z.number().int(),
  unsubscribed: z.number().int(),
  /** Confirmed in the last 7 and 30 days. */
  last7Days: z.number().int(),
  last30Days: z.number().int(),
  /** Where confirmed subscribers came from, biggest first. */
  topSources: z.array(z.object({ source: z.string(), count: z.number().int() })),
  /** The skills that brought the most subscribers. */
  topSkills: z.array(z.object({ skill: z.string(), count: z.number().int() })),
});
export type SubscriberStats = z.infer<typeof SubscriberStatsSchema>;
