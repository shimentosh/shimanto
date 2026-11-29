import { z } from 'zod';

/**
 * Admin API keys: long-lived Bearer tokens for the MCP server and scripts. A key acts as the admin
 * who made it, with that admin's role. Keys can't create keys, manage users or change settings.
 */
export const API_KEY_PREFIX = 'sxk_';

export const ApiKeySchema = z.object({
  id: z.string(),
  name: z.string(),
  /** The start of the key, e.g. "sxk_ab12cd34", to recognise it. */
  prefix: z.string(),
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
});
export type ApiKeyInput = z.input<typeof ApiKeyInputSchema>;

/** Returned once, at creation: the only time the full key is visible. */
export const CreatedApiKeySchema = ApiKeySchema.extend({ key: z.string() });
export type CreatedApiKey = z.infer<typeof CreatedApiKeySchema>;
