# @shimanto/mcp

An MCP server that lets any AI (Claude, ChatGPT, Grok, Cursor, n8n or your own bot) run the
shimanto.xyz store through the admin API: products and sales pages, payments, discounts, coupons,
free-access links, orders, customers, support tickets, reviews, leads and sales reports.

## Two ways to run it

**Hosted (recommended).** The API serves it at `https://api.shimanto.xyz/mcp` (Streamable HTTP,
stateless; see `apps/api/src/mcp/mcp.ts`). Nothing to install:

```sh
claude mcp add --transport http shimanto-store --scope user \
  https://api.shimanto.xyz/mcp --header "Authorization: Bearer sxk_…"
```

Apps that only take a URL (Claude connectors, ChatGPT developer mode, the Grok API) can use
`https://api.shimanto.xyz/mcp?key=sxk_…`: the API moves the key into the header before logging.
Hosted, uploads only take public `https` links, never paths on the server.

**Local (stdio).** For uploads straight from your disk:

1. `pnpm --filter @shimanto/mcp build`
2. `claude mcp add shimanto-store --scope user --env SHIMANTO_API_URL=https://api.shimanto.xyz --env SHIMANTO_API_KEY=sxk_… -- node /absolute/path/to/apps/mcp/dist/index.js`

| Variable            | Default                 |                                     |
| ------------------- | ----------------------- | ----------------------------------- |
| `SHIMANTO_API_KEY`  | required                | An admin API key (`sxk_…`)          |
| `SHIMANTO_API_URL`  | `http://localhost:4000` | The API                             |
| `SHIMANTO_SITE_URL` | `https://shimanto.xyz`  | Used for product and checkout links |

**Admin → Settings → API & MCP** shows every setup with your key filled in.

## What a key can do

A key acts as the admin who made it, with that admin's role, within its access level:

- **Full access:** everything below.
- **Sales & support:** read everything, `payment_link`, `check_payment`, reply to and close tickets, resend
  receipts, deliver again, retry deliveries, password resets, lead updates. For bots that talk to
  customers.
- **Read only:** read tools and `payment_link`.

The server only offers the tools a key allows (it asks `GET /v1/admin/api-key`), and the API
enforces the same rules on every call (`@SupportKeys()` marks the changes a support key may make).
No key can create keys, manage admins, or read or change Settings (`@SessionOnly()`). Revoking a
key, letting it expire, or disabling its admin stops it at once.

## Tools

- **Overview:** `dashboard`, `sales_report`, `recent_activity`
- **Payments:** `payment_link` (prices a cart, returns a checkout link for card, PayPal or bKash)
- **Products:** `list_products`, `get_product`, `create_product`, `update_product`,
  `set_product_status`, `set_discount`, `delete_product`, `upload_image`,
  `upload_product_file`, `list_files`
- **Coupons:** `list_coupons`, `create_coupon`, `update_coupon`, `delete_coupon`,
  `create_free_access_link`
- **Orders:** `list_orders`, `get_order`, `check_payment` (bKash/bank: amount, TrxID, sender,
  screenshot as an image), `order_action`, `bulk_orders`, `set_order_note`,
  `create_manual_order`, `delivery_action`
- **Customers:** `list_customers`, `get_customer`, `customer_action`
- **Inbox:** `list_tickets`, `get_ticket`, `reply_ticket`, `set_ticket_status`, `list_reviews`,
  `moderate_review`, `add_review`, `edit_review`, `delete_review`, `list_leads`, `get_lead`, `update_lead`

Money is in normal units both ways: you send `599` for ৳599, and every amount a tool returns is
written out with its currency (`"14,376.00 BDT"`). The API's minor units never reach the model.
