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
/** Minor units → "1,499.00 BDT". */
export const show = (minor: number | null | undefined, currency: string) =>
  minor == null
    ? null
    : `${(minor / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;

/** Fields that hold money (in minor units) on an object that has, or sits inside, a `currency`. */
const AMOUNT_KEYS = new Set([
  'price',
  'compareAtPrice',
  'unitPrice',
  'lineTotal',
  'subtotal',
  'discount',
  'total',
  'amount',
  'refunded',
  'refundedAmount',
  'revenue',
]);
const CURRENCY = /^[A-Z]{3}$/;

/** `{ BDT: 1437600, USD: 500 }`: money per currency, as the reports and dashboard return it. */
function isCurrencyMap(value: unknown): value is Record<string, number> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const entries = Object.entries(value);
  return entries.length > 0 && entries.every(([k, v]) => CURRENCY.test(k) && typeof v === 'number');
}

/**
 * The API stores money in minor units (paisa, cents). Models misread those as taka or dollars
 * (৳14,376 reported as ৳14,37,600), so every result is rewritten with amounts as text in normal
 * units and their currency, "14,376.00 BDT", the same units tools take as input.
 */
export function readableMoney(data: unknown, currency?: string): unknown {
  if (Array.isArray(data)) return data.map((item) => readableMoney(item, currency));
  if (!data || typeof data !== 'object') return data;
  const obj = data as Record<string, unknown>;
  const here =
    typeof obj.currency === 'string' && CURRENCY.test(obj.currency) ? obj.currency : currency;
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (isCurrencyMap(value)) {
      out[key] = Object.fromEntries(Object.entries(value).map(([c, v]) => [c, show(v, c)]));
    } else if (typeof value === 'number' && here && AMOUNT_KEYS.has(key)) {
      out[key] = show(value, here);
    } else if (key === 'value' && typeof value === 'number' && obj.type === 'FIXED' && here) {
      // A fixed coupon's value is money; a PERCENT coupon's value is a percentage.
      out[key] = show(value, here);
    } else {
      out[key] = readableMoney(value, here);
    }
  }
  return out;
}

export const money = (what: string) =>
  z.number().min(0).describe(`${what}, in normal units, e.g. 49 or 19.99 (not cents)`);

export const limit = z.number().int().min(1).max(100).optional().describe('How many (default 25)');
export const cursor = z.string().optional().describe('nextCursor from the previous page');

export function json(data: unknown): CallToolResult {
  return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
}

const RAW = Symbol('raw tool result');
/** A finished tool result (e.g. with an image) that `run` passes through untouched. */
export const rawResult = (result: CallToolResult) => ({ [RAW]: result });

/** Runs a tool body; API errors come back as readable tool errors instead of crashing the call. */
export async function run(body: () => Promise<unknown>): Promise<CallToolResult> {
  try {
    const result = await body();
    if (result && typeof result === 'object' && RAW in result) {
      return (result as { [RAW]: CallToolResult })[RAW];
    }
    return typeof result === 'string'
      ? { content: [{ type: 'text', text: result }] }
      : json(readableMoney(result ?? { ok: true }));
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
