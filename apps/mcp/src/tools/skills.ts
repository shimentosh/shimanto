import { z } from 'zod';
import { DANGER, READ, type Register, WRITE, run } from '../helpers.js';

/** The shelves at /skills. Mirrors SKILL_CATEGORIES in @shimanto/types (the API checks it). */
const CATEGORIES = [
  'content',
  'video',
  'marketing',
  'seo',
  'design',
  'writing',
  'development',
  'automation',
  'business',
  'research',
  'productivity',
] as const;
const AGENTS = ['claude-code', 'claude', 'codex', 'gemini', 'cursor'] as const;

const skillRef = z.string().describe('Skill id or slug, e.g. "carousel-writer"');

const skillFields = {
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional()
    .describe('URL name, e.g. "carousel-writer" → shimanto.xyz/skills/carousel-writer'),
  name: z.string().min(1).max(120).optional(),
  summary: z.string().min(1).max(280).optional().describe('One line on the card'),
  description: z
    .string()
    .max(20_000)
    .optional()
    .describe('What it does, when to use it and an example (light markdown)'),
  category: z.enum(CATEGORIES).optional().describe('The shelf it sits on'),
  tags: z.array(z.string().min(1).max(40)).max(12).optional(),
  agents: z
    .array(z.enum(AGENTS))
    .max(5)
    .optional()
    .describe('The AI tools it runs in (default claude-code)'),
  content: z
    .string()
    .max(200_000)
    .optional()
    .describe(
      'The full SKILL.md text: shown as a preview, and the download when no zip is attached',
    ),
  version: z.string().max(40).optional(),
  featured: z.boolean().optional().describe('Shown first in the library'),
};

interface SkillRow {
  id: string;
  slug: string;
  name: string;
  status: string;
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);

/**
 * The free skills library at shimanto.xyz/skills, and the email list it grows. An AI can write a
 * skill, upload it here as a draft and publish it; visitors get it by email.
 */
export const registerSkills: Register = (server, { api, siteUrl }) => {
  const link = (slug: string) => `${siteUrl}/skills/${slug}`;
  const brief = (s: SkillRow) => ({
    id: s.id,
    slug: s.slug,
    name: s.name,
    status: s.status,
    url: link(s.slug),
  });

  server.registerTool(
    'list_skills',
    {
      title: 'List skills',
      description: 'Skills in the free library (drafts too), with category, status and downloads.',
      inputSchema: {
        status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
        category: z.enum(CATEGORIES).optional(),
        q: z.string().max(120).optional(),
      },
      annotations: READ,
    },
    (query) =>
      run(async () => {
        const rows = await api.get<Array<SkillRow & Record<string, unknown>>>(
          '/admin/skills',
          query,
        );
        // The list leaves out the SKILL.md text: get_skill has it.
        return rows.map(({ content: _content, description: _description, ...row }) => ({
          ...row,
          url: link(row.slug),
        }));
      }),
  );

  server.registerTool(
    'get_skill',
    {
      title: 'Get a skill',
      description: 'Everything about one skill, with its SKILL.md text and attached zip.',
      inputSchema: { skill: skillRef },
      annotations: READ,
    },
    ({ skill }) => run(() => api.get(`/admin/skills/${encodeURIComponent(skill)}`)),
  );

  server.registerTool(
    'create_skill',
    {
      title: 'Add a skill',
      description:
        'Adds a skill to the library as a DRAFT. Pass its SKILL.md as `content`; for a skill with scripts or several files, also upload a zip with upload_skill_file. Publish with set_skill_status.',
      inputSchema: {
        ...skillFields,
        name: z.string().min(1).max(120),
        summary: z.string().min(1).max(280).describe('One line on the card'),
        category: z.enum(CATEGORIES).describe('The shelf it sits on'),
      },
      annotations: WRITE,
    },
    (input) =>
      run(async () => {
        const created = await api.post<SkillRow>('/admin/skills', {
          ...input,
          slug: input.slug ?? slugify(input.name),
        });
        return {
          created: brief(created),
          next: 'Check it, then publish it with set_skill_status.',
        };
      }),
  );

  server.registerTool(
    'update_skill',
    {
      title: 'Update a skill',
      description:
        'Changes only the fields you pass (lists replace the old list). A published skill updates on the site right away.',
      inputSchema: { skill: skillRef, ...skillFields },
      annotations: WRITE,
    },
    ({ skill, ...fields }) =>
      run(async () => {
        if (!Object.keys(fields).length)
          throw new Error('Nothing to change: pass at least one field.');
        return brief(
          await api.patch<SkillRow>(`/admin/skills/${encodeURIComponent(skill)}`, fields),
        );
      }),
  );

  server.registerTool(
    'upload_skill_file',
    {
      title: 'Attach a zip to a skill',
      description:
        'Uploads a private zip (SKILL.md with its scripts and files) from a local path or URL and attaches it: subscribers then download the zip instead of SKILL.md.',
      inputSchema: {
        skill: skillRef,
        source: z.string().describe('Absolute file path, or an http(s) URL'),
      },
      annotations: WRITE,
    },
    ({ skill, source }) =>
      run(async () => {
        const file = await api.upload<{ id: string; filename: string }>('/admin/files', source);
        const updated = await api.patch<SkillRow>(`/admin/skills/${encodeURIComponent(skill)}`, {
          fileId: file.id,
        });
        return { ...brief(updated), file: file.filename };
      }),
  );

  server.registerTool(
    'set_skill_status',
    {
      title: 'Publish, unpublish or archive a skill',
      description:
        'publish = in the library at /skills; unpublish = back to draft; archive = retired.',
      inputSchema: { skill: skillRef, action: z.enum(['publish', 'unpublish', 'archive']) },
      annotations: WRITE,
    },
    ({ skill, action }) =>
      run(async () =>
        brief(await api.post<SkillRow>(`/admin/skills/${encodeURIComponent(skill)}/${action}`)),
      ),
  );

  server.registerTool(
    'delete_skill',
    {
      title: 'Delete a skill',
      description:
        'Deletes a skill and its download history. Can’t be undone: archive it instead to keep it.',
      inputSchema: { skill: skillRef },
      annotations: DANGER,
    },
    ({ skill }) =>
      run(async () => {
        await api.delete(`/admin/skills/${encodeURIComponent(skill)}`);
        return { deleted: skill };
      }),
  );

  // ───── Email subscribers ─────

  server.registerTool(
    'subscriber_stats',
    {
      title: 'Email list totals',
      description:
        'How many email subscribers: confirmed, waiting to confirm, unsubscribed, new in the last 7 and 30 days, and the pages and skills that brought them.',
      inputSchema: {},
      annotations: READ,
    },
    () => run(() => api.get('/admin/subscribers/stats')),
  );

  server.registerTool(
    'list_subscribers',
    {
      title: 'List email subscribers',
      description: 'Newest first. Filter by status or search an email, page or skill.',
      inputSchema: {
        status: z.enum(['PENDING', 'CONFIRMED', 'UNSUBSCRIBED']).optional(),
        q: z.string().max(120).optional(),
        limit: z.number().int().min(1).max(200).optional(),
        cursor: z.string().optional(),
      },
      annotations: READ,
    },
    (query) => run(() => api.get('/admin/subscribers', query)),
  );
};
