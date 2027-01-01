import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { AdminClient, type ClientOptions } from './client.js';
import type { Access } from './helpers.js';
import { registerCatalog } from './tools/catalog.js';
import { registerInbox } from './tools/inbox.js';
import { registerSales } from './tools/sales.js';
import { registerSkills } from './tools/skills.js';
import { registerArticles } from './tools/articles.js';
import { registerUpdates } from './tools/updates.js';

export type { Access };

/** Changes a "Sales & support" key may make; every other change needs a full-access key. */
const SUPPORT_TOOLS = new Set([
  'reply_ticket',
  'set_ticket_status',
  'update_lead',
  'order_action',
  'delivery_action',
  'customer_action',
  'check_payment',
]);

const ACCESS_NOTE: Record<Access, string> = {
  FULL: 'This key has full access.',
  SUPPORT:
    'This key is for sales and support: read the store, send payment links, answer tickets, resend receipts, retry deliveries and send password resets. It cannot change products, prices, coupons or refund.',
  READ: 'This key is read-only: look things up and send payment links, nothing else.',
};

function instructions(access: Access) {
  return `Manage the shimanto.xyz store: products and their sales pages, discounts, coupons, orders, payments, customers, support tickets, reviews, leads, the free skills library at /skills and its email subscribers, the timeline on the home page (post_update posts, threads included, with their dates) and blog articles (write_article). ${ACCESS_NOTE[access]}

- Products can be named by slug, name or id. New products start as DRAFT; publish with set_product_status.
- Money is always in normal units, both ways: you send 599 for ৳599, and every amount you get back is already written out with its currency, e.g. "14,376.00 BDT". Never divide or multiply amounts by 100. Never add amounts in different currencies together.
- To take a payment, use payment_link: it prices the cart and returns a checkout link to send. The buyer pays by card, PayPal or a manual method (bKash, bank) on that page; card and PayPal confirm themselves.
- Manual payments (bKash, bank) wait in list_orders with toVerify: true. check_payment shows the amount, TrxID, sender and the buyer's screenshot. Confirm (order_action confirm_payment, or bulk_orders for many) only after the money shows in the account: a screenshot alone can be faked. Confirming delivers the product.
- For a sale use set_discount; to give a product away use create_free_access_link (100% coupon) or create_manual_order with price 0.
- Refunds, cancellations, deletes and disabling customers can't be undone: say what will happen and get a yes first.
- Talking to a customer rather than the store owner: share only that person's own orders, and only once the email they bought with matches. Never reveal other customers, notes, revenue or coupons not meant for them. Hand anything you can't do to a support ticket.
- Settings, admin users and API keys are not available here on purpose: those need the admin website.`;
}

export interface ServerOptions extends ClientOptions {
  siteUrl?: string;
  /** What the key may do; tools it can't use aren't offered. Default FULL (the API still checks). */
  access?: Access;
}

export function createServer(options: ServerOptions) {
  const access = options.access ?? 'FULL';
  const server = new McpServer(
    { name: 'shimanto-store', version: '0.2.0' },
    { instructions: instructions(access) },
  );

  // Offer only the tools this key may use: read-only tools to every key, the support set to
  // support keys, everything to full keys. The API enforces the same rules on every call.
  const register = server.registerTool.bind(server);
  server.registerTool = ((name, config, callback) => {
    const readOnly = config.annotations?.readOnlyHint === true;
    const allowed =
      access === 'FULL' || readOnly || (access === 'SUPPORT' && SUPPORT_TOOLS.has(name));
    return allowed ? register(name, config, callback) : undefined;
  }) as typeof server.registerTool;

  const ctx = {
    api: new AdminClient(options),
    siteUrl: (options.siteUrl ?? 'https://shimanto.xyz').replace(/\/+$/, ''),
    access,
  };
  registerSales(server, ctx);
  registerCatalog(server, ctx);
  registerInbox(server, ctx);
  registerSkills(server, ctx);
  registerUpdates(server, ctx);
  registerArticles(server, ctx);
  return server;
}
