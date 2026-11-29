import { z } from 'zod';
import { READ, type Register, WRITE, cursor, limit, run } from '../helpers.js';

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
