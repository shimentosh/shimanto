import { z } from 'zod';
import { DANGER, READ, type Register, WRITE, cursor, findProduct, limit, run } from '../helpers.js';

/** Support tickets, reviews, leads and the audit log: the things that need a reply or a decision. */
export const registerInbox: Register = (server, { api }) => {
  server.registerTool(
    'list_tickets',
    {
      title: 'List support tickets',
      description: 'Support tickets, newest activity first. OPEN = waiting for you.',
      inputSchema: {
        status: z.enum(['OPEN', 'PENDING', 'RESOLVED', 'CLOSED']).optional(),
        q: z.string().optional(),
        limit,
        cursor,
      },
      annotations: READ,
    },
    (query) => run(() => api.get('/admin/tickets', query)),
  );

  server.registerTool(
    'get_ticket',
    {
      title: 'Read a ticket',
      description: 'The whole conversation of one ticket, with the customer and their order.',
      inputSchema: { ticket: z.string().describe('Ticket id') },
      annotations: READ,
    },
    ({ ticket }) => run(() => api.get(`/admin/tickets/${ticket}`)),
  );

  server.registerTool(
    'reply_ticket',
    {
      title: 'Reply to a ticket',
      description:
        'Sends a reply to the customer (they get an email). Optionally set the status at the same time, e.g. RESOLVED.',
      inputSchema: {
        ticket: z.string().describe('Ticket id'),
        message: z.string().min(1).max(10_000),
        status: z.enum(['OPEN', 'PENDING', 'RESOLVED', 'CLOSED']).optional(),
      },
      annotations: WRITE,
    },
    ({ ticket, message, status }) =>
      run(() =>
        api.postForm(`/admin/tickets/${ticket}/messages`, {
          message,
          ...(status ? { status } : {}),
        }),
      ),
  );

  server.registerTool(
    'set_ticket_status',
    {
      title: 'Ticket status',
      description: 'Change a ticket’s status without replying.',
      inputSchema: {
        ticket: z.string().describe('Ticket id'),
        status: z.enum(['OPEN', 'PENDING', 'RESOLVED', 'CLOSED']),
      },
      annotations: WRITE,
    },
    ({ ticket, status }) => run(() => api.patch(`/admin/tickets/${ticket}`, { status })),
  );

  server.registerTool(
    'list_reviews',
    {
      title: 'List product reviews',
      description: 'Customer reviews. PENDING ones wait for approval before they show on the site.',
      inputSchema: {
        status: z.enum(['PENDING', 'APPROVED', 'HIDDEN']).optional(),
        q: z.string().optional(),
        limit,
        cursor,
      },
      annotations: READ,
    },
    (query) => run(() => api.get('/admin/reviews', query)),
  );

  server.registerTool(
    'moderate_review',
    {
      title: 'Approve or hide a review',
      description: 'APPROVED shows it on the product page; HIDDEN keeps it off the site.',
      inputSchema: {
        review: z.string().describe('Review id'),
        status: z.enum(['APPROVED', 'HIDDEN', 'PENDING']),
      },
      annotations: WRITE,
    },
    ({ review, status }) => run(() => api.patch(`/admin/reviews/${review}`, { status })),
  );

  const reviewContent = {
    rating: z.number().int().min(1).max(5),
    body: z.string().min(3).max(1500).describe('The review, in the reviewer’s own words'),
    displayName: z
      .string()
      .min(2)
      .max(60)
      .describe('The reviewer’s name as they’d want it, e.g. "Rafi H."'),
    headline: z.string().max(80).optional().describe('Line under the name, e.g. "Finance Shorts"'),
    source: z
      .string()
      .min(2)
      .max(40)
      .describe('Where they gave it: Facebook, WhatsApp, Email, YouTube, Instagram…'),
    date: z.string().optional().describe('When they gave it, YYYY-MM-DD. Default: today'),
  };

  server.registerTool(
    'add_review',
    {
      title: 'Add a real review',
      description:
        'Adds a review a real person gave about a product somewhere else (a Facebook comment, a WhatsApp message, an email). Use their words and name, and the date they gave it. It shows on the product page "via <source>", never as a verified buyer. Never invent reviews, names or quotes.',
      inputSchema: {
        product: z.string().describe('Product id, slug or name'),
        ...reviewContent,
        hidden: z.boolean().optional().describe('Add it without showing it yet'),
      },
      annotations: WRITE,
    },
    ({ product, hidden, ...content }) =>
      run(async () => {
        const p = await findProduct(api, product);
        return api.post('/admin/reviews', {
          productId: p.id,
          ...content,
          status: hidden ? 'HIDDEN' : 'APPROVED',
        });
      }),
  );

  server.registerTool(
    'edit_review',
    {
      title: 'Edit an added review',
      description:
        'Fixes the wording, name, stars, source or date of a review an admin added. Reviews customers wrote in the portal can only be approved or hidden (moderate_review).',
      inputSchema: {
        review: z.string().describe('Review id'),
        rating: reviewContent.rating.optional(),
        body: reviewContent.body.optional(),
        displayName: reviewContent.displayName.optional(),
        headline: z.string().max(80).nullish(),
        source: reviewContent.source.optional(),
        date: reviewContent.date,
      },
      annotations: WRITE,
    },
    ({ review, ...changes }) => run(() => api.patch(`/admin/reviews/${review}`, changes)),
  );

  server.registerTool(
    'delete_review',
    {
      title: 'Delete an added review',
      description: 'Deletes a review an admin added. Customers’ own reviews can only be hidden.',
      inputSchema: { review: z.string().describe('Review id') },
      annotations: DANGER,
    },
    ({ review }) =>
      run(async () => {
        await api.delete(`/admin/reviews/${review}`);
        return 'Deleted.';
      }),
  );

  const LEAD_STATUS = ['NEW', 'CONTACTED', 'QUALIFIED', 'WON', 'LOST'] as const;

  server.registerTool(
    'list_leads',
    {
      title: 'List leads',
      description: 'Contact-form leads (work with me, collaborations, consulting…), newest first.',
      inputSchema: {
        status: z.enum(LEAD_STATUS).optional(),
        intent: z
          .enum([
            'WORK_WITH_ME',
            'BUILD_SOMETHING',
            'BUSINESS_COLLABORATION',
            'PRODUCT_COLLABORATION',
            'CONSULTING',
            'PARTNERSHIP',
            'SPEAKING',
            'SUPPORT',
            'OTHER',
          ])
          .optional(),
        q: z.string().optional(),
        limit,
        cursor,
      },
      annotations: READ,
    },
    (query) => run(() => api.get('/admin/leads', query)),
  );

  server.registerTool(
    'get_lead',
    {
      title: 'Read a lead',
      description: 'One lead with their message, details and notes.',
      inputSchema: { lead: z.string().describe('Lead id') },
      annotations: READ,
    },
    ({ lead }) => run(() => api.get(`/admin/leads/${lead}`)),
  );

  server.registerTool(
    'update_lead',
    {
      title: 'Update a lead',
      description: 'Move a lead along the pipeline and/or add a private note.',
      inputSchema: {
        lead: z.string().describe('Lead id'),
        status: z.enum(LEAD_STATUS).optional(),
        note: z.string().min(1).max(5000).optional(),
      },
      annotations: WRITE,
    },
    ({ lead, status, note }) =>
      run(async () => {
        if (!status && !note) throw new Error('Pass a status, a note, or both.');
        const out: Record<string, unknown> = {};
        if (status) out.lead = await api.patch(`/admin/leads/${lead}`, { status });
        if (note) out.note = await api.post(`/admin/leads/${lead}/notes`, { body: note });
        return out;
      }),
  );

  server.registerTool(
    'recent_activity',
    {
      title: 'Audit log',
      description:
        'Who changed what, newest first: product edits, refunds, coupon changes… Filter by entity (e.g. Product) and id.',
      inputSchema: {
        entity: z.string().optional().describe('e.g. Product, Order, Coupon, Customer'),
        entityId: z.string().optional(),
        limit,
        cursor,
      },
      annotations: READ,
    },
    (query) => run(() => api.get('/admin/audit-log', query)),
  );
};
