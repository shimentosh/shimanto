#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { AdminClient } from './client.js';
import type { Access } from './helpers.js';
import { createServer } from './server.js';

/**
 * Stdio entry point for Claude Desktop / Claude Code:
 *   SHIMANTO_API_URL  the API, e.g. https://api.shimanto.xyz (default http://localhost:4000)
 *   SHIMANTO_API_KEY  an admin API key (sxk_…) from Admin → Settings → API keys
 *   SHIMANTO_SITE_URL the public site, for links (default https://shimanto.xyz)
 */
const apiKey = process.env.SHIMANTO_API_KEY;
if (!apiKey?.startsWith('sxk_')) {
  // stdout is the MCP channel; human-readable errors go to stderr.
  console.error(
    'shimanto-mcp: set SHIMANTO_API_KEY to an admin API key (sxk_…). Make one in Admin → Settings → API keys.',
  );
  process.exit(1);
}

const apiUrl = process.env.SHIMANTO_API_URL ?? 'http://localhost:4000';
// Offer only the tools this key may use. An older API without the endpoint: assume full access
// (the API still refuses anything the key can't do).
const access = await new AdminClient({ apiUrl, apiKey })
  .get<{ access: Access }>('/admin/api-key')
  .then((k) => k.access)
  .catch(() => 'FULL' as const);

const server = createServer({ apiUrl, apiKey, siteUrl: process.env.SHIMANTO_SITE_URL, access });
await server.connect(new StdioServerTransport());
