import { z } from 'zod';
import { DANGER, READ, type Register, WRITE, run } from '../helpers.js';

interface UpdateRow {
  id: string;
  body: string;
  status: string;
  pinned: boolean;
  publishedAt: string | null;
}

const updateFields = {
  body: z
    .string()
    .min(1)
    .max(2000)
    .describe('The post, in plain text (like a tweet; line breaks are kept)'),
  link: z
    .string()
    .url()
    .nullable()
    .optional()
    .describe('One link it points to, shown as a card under the post (null removes it)'),
  linkLabel: z
    .string()
    .max(120)
    .nullable()
    .optional()
    .describe('Title of the link card, e.g. "ClipMesh is live"'),
  pinned: z.boolean().optional().describe('Pinned posts stay at the top of the timeline'),
  publishedAt: z
    .string()
    .datetime({ offset: true })
    .nullable()
    .optional()
    .describe(
      'When it happened, ISO date-time, e.g. "2026-10-09T12:00:00+06:00". Leave out for now; a past date logs earlier work in its place on the timeline. Never in the future.',
    ),
};

/**
 * Updates: short posts on the timeline at shimanto.xyz (the home page), like tweets, next to the
 * blog posts, tools and skills. Each carries its date, so a bot can log every launch and push.
 */
export const registerUpdates: Register = (server, { api, siteUrl }) => {
  const brief = (u: UpdateRow) => ({
    id: u.id,
    status: u.status,
    pinned: u.pinned,
    publishedAt: u.publishedAt,
    text: u.body.length > 140 ? `${u.body.slice(0, 140)}…` : u.body,
    seenAt: `${siteUrl}/`,
  });

  server.registerTool(
    'list_updates',
    {
      title: 'List timeline updates',
      description: 'The short posts on the site’s timeline, pinned first, then newest first.',
      inputSchema: { status: z.enum(['DRAFT', 'PUBLISHED']).optional() },
      annotations: READ,
    },
    (query) => run(async () => (await api.get<UpdateRow[]>('/admin/updates', query)).map(brief)),
  );

  server.registerTool(
    'post_update',
    {
      title: 'Post an update to the timeline',
      description:
        'Posts a short update (what was shipped, launched or learned) to the timeline on the home page, live at once with today’s date, like a post on X. For a thread, put the first post in `body` and the rest in `thread`, in order. `replyTo` adds to an existing thread. Add `publishedAt` to log something done earlier, `link` for a card, `image` for a picture, or `draft: true` to save it unposted.',
      inputSchema: {
        ...updateFields,
        image: z
          .string()
          .optional()
          .describe('A picture to show: absolute file path or http(s) URL (PNG, JPEG, WebP)'),
        imageAlt: z.string().max(200).optional().describe('What the picture shows'),
        draft: z.boolean().optional().describe('Save without posting'),
        thread: z
          .array(z.string().min(1).max(2000))
          .max(25)
          .optional()
          .describe('More posts after the first, in order: makes it a thread'),
        replyTo: z
          .string()
          .optional()
          .describe('Id of a thread’s first post (from list_updates) to add this post to it'),
      },
      annotations: WRITE,
    },
    ({ image, imageAlt, draft, thread = [], replyTo, ...input }) =>
      run(async () => {
        const media = image
          ? await api.upload<{ id: string }>('/admin/media', image, {
              alt: imageAlt ?? input.linkLabel ?? 'Picture for an update',
              visibility: 'public',
            })
          : null;
        const status = draft ? 'DRAFT' : 'PUBLISHED';
        const created = await api.post<UpdateRow>('/admin/updates', {
          ...input,
          imageId: media?.id,
          parentId: replyTo,
          status,
        });
        // Each later part a second apart, so the thread keeps its order.
        const start = input.publishedAt ? new Date(input.publishedAt).getTime() : Date.now();
        const parts: UpdateRow[] = [];
        for (const [i, body] of thread.entries()) {
          parts.push(
            await api.post<UpdateRow>('/admin/updates', {
              body,
              parentId: replyTo ?? created.id,
              status,
              publishedAt: new Date(Math.min(start + (i + 1) * 1000, Date.now())).toISOString(),
            }),
          );
        }
        return {
          posted: brief(created),
          ...(parts.length ? { thread: parts.map(brief) } : {}),
          page: `${siteUrl}/posts/${replyTo ?? created.id}`,
        };
      }),
  );

  server.registerTool(
    'edit_update',
    {
      title: 'Edit a timeline update',
      description:
        'Changes only what you pass: the text, link, pin, date, or posts a draft (status PUBLISHED). The site refreshes at once.',
      inputSchema: {
        id: z.string(),
        ...updateFields,
        body: updateFields.body.optional(),
        status: z.enum(['DRAFT', 'PUBLISHED']).optional().describe('DRAFT hides it from the site'),
      },
      annotations: WRITE,
    },
    ({ id, ...input }) =>
      run(async () =>
        brief(await api.patch<UpdateRow>(`/admin/updates/${encodeURIComponent(id)}`, input)),
      ),
  );

  server.registerTool(
    'delete_update',
    {
      title: 'Delete a timeline update',
      description: 'Removes an update from the timeline for good. Can’t be undone.',
      inputSchema: { id: z.string() },
      annotations: DANGER,
    },
    ({ id }) =>
      run(async () => {
        await api.delete(`/admin/updates/${encodeURIComponent(id)}`);
        return { deleted: id };
      }),
  );
};
