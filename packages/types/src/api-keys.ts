import { z } from 'zod';

/**
 * Admin API keys: long-lived Bearer tokens for the MCP server and scripts. A key acts as the admin
 * who made it, with that admin's role. Keys can't create keys, manage users or change settings.
 */
export const API_KEY_PREFIX = 'sxk_';

/**
 * What a key may do, on top of its admin's role:
 * - FULL: everything an API key can (products, prices, coupons, orders, refunds, customers…).
 * - SUPPORT: read the store, take payments by sending checkout links, answer tickets, resend
 *   receipts, retry deliveries and send password resets. For bots that talk to customers.
 * - READ: look only. For reports and dashboards.
 */
export const ApiKeyAccessSchema = z.enum(['FULL', 'SUPPORT', 'READ']);
export type ApiKeyAccess = z.infer<typeof ApiKeyAccessSchema>;

export const ApiKeySchema = z.object({
  id: z.string(),
  name: z.string(),
  /** The start of the key, e.g. "sxk_ab12cd34", to recognise it. */
  prefix: z.string(),
  access: ApiKeyAccessSchema,
  lastUsedAt: z.string().nullable(),
  expiresAt: z.string().nullable(),
  revokedAt: z.string().nullable(),
  createdAt: z.string(),
});
export type ApiKey = z.infer<typeof ApiKeySchema>;

export const ApiKeyInputSchema = z.object({
  name: z.string().trim().min(2, 'Name it, e.g. "Claude on my Mac"').max(60),
  /** Days until it stops working. Empty = never expires. */
  expiresInDays: z.coerce.number().int().min(1).max(3650).nullish(),
  access: ApiKeyAccessSchema.default('FULL'),
});
export type ApiKeyInput = z.input<typeof ApiKeyInputSchema>;

/** Returned once, at creation: the only time the full key is visible. */
export const CreatedApiKeySchema = ApiKeySchema.extend({ key: z.string() });
export type CreatedApiKey = z.infer<typeof CreatedApiKeySchema>;

/** The key a request was signed with, for the MCP server to offer only the tools it allows. */
export const CurrentApiKeySchema = ApiKeySchema.pick({ id: true, name: true, access: true });
export type CurrentApiKey = z.infer<typeof CurrentApiKeySchema>;
