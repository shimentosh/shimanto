import type { LeadIntent, LeadStatus } from '@shimanto/types';
import { type StatusTone, humanize } from '@shimanto/ui';

/** What `GET /v1/admin/leads` returns per row (the Prisma Lead, dates as strings). */
export interface AdminLead {
  id: string;
  intent: LeadIntent;
  name: string;
  email: string;
  company: string | null;
  budgetRange: string | null;
  timeline: string | null;
  message: string;
  /** Page (or full URL) the lead came from. */
  source: string | null;
  utm: Record<string, string> | null;
  locale: string;
  status: LeadStatus;
  position: number;
  assignedToId: string | null;
  assignedTo: { id: string; name: string | null; email: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminLeadNote {
  id: string;
  body: string;
  createdAt: string;
  author: { id: string; name: string | null; email: string } | null;
}

/** `GET /v1/admin/leads/:id`. */
export interface AdminLeadDetail extends AdminLead {
  notes: AdminLeadNote[];
}

export const LEAD_STATUSES: LeadStatus[] = ['NEW', 'CONTACTED', 'QUALIFIED', 'WON', 'LOST'];

export const LEAD_INTENTS: LeadIntent[] = [
  'UNPAID_ORDER',
  'WORK_WITH_ME',
  'BUILD_SOMETHING',
  'BUSINESS_COLLABORATION',
  'PRODUCT_COLLABORATION',
  'CONSULTING',
  'PARTNERSHIP',
  'SPEAKING',
  'SUPPORT',
  'OTHER',
];

/** "Unpaid order" for store-made leads, the form's wording for the rest. */
export function intentLabel(intent: LeadIntent): string {
  return intent === 'UNPAID_ORDER' ? 'Unpaid order' : humanize(intent);
}

/** The UI kit has no lead statuses, so the tone is set here: new ones stand out. */
const TONES: Record<LeadStatus, StatusTone> = {
  NEW: 'warning',
  CONTACTED: 'info',
  QUALIFIED: 'info',
  WON: 'success',
  LOST: 'neutral',
};
export const leadTone = (status: LeadStatus): StatusTone => TONES[status];

/** Order number named in an unpaid-order summary ("… Order #13."), if any. */
export function orderNumberIn(message: string): string | null {
  return /Order #(\d+)/.exec(message)?.[1] ?? null;
}

/** The landing page's host for a full URL; a bare path ("/collaborate") is shown as is. */
function pageLabel(source: string): string {
  try {
    const url = new URL(source);
    return url.host + (url.pathname === '/' ? '' : url.pathname);
  } catch {
    return source;
  }
}

/** Where the lead came from: the campaign when tagged, else the landing page. */
export function sourceLabel(lead: Pick<AdminLead, 'source' | 'utm'>): string {
  const utm = lead.utm ?? {};
  const tagged = [utm.source, utm.campaign].filter(Boolean).join(' / ');
  if (tagged) return tagged;
  return lead.source ? pageLabel(lead.source) : 'Direct';
}
