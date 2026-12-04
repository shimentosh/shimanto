import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { type AdminClient, ApiError } from './client.js';

/** What the API key may do. Mirrors ApiKeyAccess in @shimanto/types (the API enforces it). */
export type Access = 'FULL' | 'SUPPORT' | 'READ';

export interface Ctx {
  api: AdminClient;
  /** Public site, for links: https://shimanto.xyz */
  siteUrl: string;
  access: Access;
}

/** Narrows an action enum to what a key may do; the first group is always offered. */
export function actionsFor<T extends string>(
  access: Access,
  actions: { support: readonly T[]; full: readonly T[] },
): [T, ...T[]] {
  const list = access === 'FULL' ? [...actions.support, ...actions.full] : [...actions.support];
  return list as [T, ...T[]];
}

export type Register = (server: McpServer, ctx: Ctx) => void;

/** Major units (49.99) → minor units (4999), as the API stores money. */
export const toMinor = (amount: number) => Math.round(amount * 100);
/** Minor units → "49.99 USD". */
export const show = (minor: number | null | undefined, currency: string) =>
  minor == null ? null : `${(minor / 100).toFixed(2)} ${currency}`;

export const money = (what: string) =>
  z.number().min(0).describe(`${what}, in normal units, e.g. 49 or 19.99 (not cents)`);

export const limit = z.number().int().min(1).max(100).optional().describe('How many (default 25)');
export const cursor = z.string().optional().describe('nextCursor from the previous page');

export function json(data: unknown): CallToolResult {
  return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
}

/** Runs a tool body; API errors come back as readable tool errors instead of crashing the call. */
export async function run(body: () => Promise<unknown>): Promise<CallToolResult> {
  try {
    const result = await body();
    return typeof result === 'string'
      ? { content: [{ type: 'text', text: result }] }
      : json(result ?? { ok: true });
  } catch (err) {
    const message =
      err instanceof ApiError
        ? `${err.message}${err.fields ? `\nDetails: ${JSON.stringify(err.fields)}` : ''}`
        : err instanceof Error
          ? err.message
          : String(err);
    return { isError: true, content: [{ type: 'text', text: message }] };
  }
}

export const READ = { readOnlyHint: true, openWorldHint: false } as const;
export const WRITE = { readOnlyHint: false, destructiveHint: false, openWorldHint: false } as const;
export const DANGER = { readOnlyHint: false, destructiveHint: true, openWorldHint: false } as const;

export interface ProductRow {
  id: string;
  slug: string;
  name: string;
  status: string;
  visibility: string;
  featured: boolean;
  comingSoon?: boolean;
  price: number;
  compareAtPrice: number | null;
  currency: string;
  badge: string | null;
  cover: { id: string; url: string } | null;
  gallery?: Array<{ id: string; url: string; alt: string | null }>;
  [key: string]: unknown;
}

/** Finds a product by id, slug or name (any case). */
export async function findProduct(api: AdminClient, ref: string): Promise<ProductRow> {
  const all = await api.get<ProductRow[]>('/admin/products');
  const needle = ref.trim().toLowerCase();
  const exact = all.find(
    (p) => p.id === ref || p.slug === needle || p.name.toLowerCase() === needle,
  );
  if (exact) return exact;
  const partial = all.filter(
    (p) => p.name.toLowerCase().includes(needle) || p.slug.includes(needle),
  );
  if (partial.length === 1) return partial[0]!;
  if (partial.length > 1) {
    throw new Error(
      `"${ref}" matches several products: ${partial.map((p) => `${p.name} (${p.slug})`).join(', ')}. Use the slug.`,
    );
  }
  throw new Error(`No product "${ref}". Products: ${all.map((p) => p.slug).join(', ') || 'none'}`);
}

export async function productDetail(api: AdminClient, ref: string): Promise<ProductRow> {
  const { id } = await findProduct(api, ref);
  return api.get<ProductRow>(`/admin/products/${id}`);
}

/** Finds an order by number ("1042", "#1042") or id. */
export async function orderId(api: AdminClient, ref: string): Promise<string> {
  const n = /^#?(\d+)$/.exec(ref.trim());
  if (!n) return ref.trim();
  const page = await api.get<{ items: Array<{ id: string; number: number }> }>('/admin/orders', {
    q: n[1],
    limit: 25,
  });
  const hit = page.items.find((o) => o.number === Number(n[1]));
  if (!hit) throw new Error(`No order #${n[1]}`);
  return hit.id;
}

interface CouponRow {
  id: string;
  code: string;
}

export async function couponId(api: AdminClient, ref: string): Promise<string> {
  const all = await api.get<CouponRow[]>('/admin/coupons');
  const hit = all.find((c) => c.id === ref || c.code === ref.trim().toUpperCase());
  if (!hit) throw new Error(`No coupon "${ref}"`);
  return hit.id;
}

/** Finds a customer by id or email. */
export async function customerId(api: AdminClient, ref: string): Promise<string> {
  if (!ref.includes('@')) return ref.trim();
  const page = await api.get<{ items: Array<{ id: string; email: string }> }>('/admin/customers', {
    q: ref.trim(),
    limit: 10,
  });
  const hit = page.items.find((c) => c.email.toLowerCase() === ref.trim().toLowerCase());
  if (!hit) throw new Error(`No customer with the email ${ref}`);
  return hit.id;
}
