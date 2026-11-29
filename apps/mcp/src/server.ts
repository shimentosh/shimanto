import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { AdminClient, type ClientOptions } from './client.js';
import { registerCatalog } from './tools/catalog.js';
import { registerInbox } from './tools/inbox.js';
import { registerSales } from './tools/sales.js';

const INSTRUCTIONS = `Manage the shimanto.xyz store: products and their sales pages, discounts, coupons, orders, customers, support tickets, reviews and leads.

- Products can be named by slug, name or id. New products start as DRAFT; publish with set_product_status.
- Prices you SEND are normal units (49 = $49). Raw amounts the API RETURNS are cents (4900 = $49); "readable" fields are already formatted.
- For a sale use set_discount; to give a product away use create_free_access_link (100% coupon) or create_manual_order with price 0.
- Refunds, cancellations, deletes and disabling customers can't be undone: say what will happen and get a yes first.
- Settings, admin users and API keys are not available here on purpose: those need the admin website.`;

export function createServer(options: ClientOptions & { siteUrl?: string }) {
  const server = new McpServer(
    { name: 'shimanto-store', version: '0.1.0' },
    { instructions: INSTRUCTIONS },
  );
  const ctx = {
    api: new AdminClient(options),
    siteUrl: (options.siteUrl ?? 'https://shimanto.xyz').replace(/\/+$/, ''),
  };
  registerSales(server, ctx);
  registerCatalog(server, ctx);
  registerInbox(server, ctx);
  return server;
}
