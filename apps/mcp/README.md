# @shimanto/mcp

An MCP server that lets Claude manage the shimanto.xyz store through the admin API: products and
sales pages, discounts, coupons, free-access links, orders, customers, support tickets, reviews,
leads and sales reports.

## Set up

1. Build it: `pnpm --filter @shimanto/mcp build`
2. In the admin, open **Settings → API & MCP** and create a key. It's shown once.
3. Add the server to Claude:

   ```sh
   claude mcp add shimanto-store --scope user \
     --env SHIMANTO_API_URL=https://api.shimanto.xyz \
     --env SHIMANTO_API_KEY=sxk_… \
     -- node /absolute/path/to/shimanto/apps/mcp/dist/index.js
   ```

   For Claude Desktop, the same values go in `claude_desktop_config.json`. The admin page shows
   both snippets with your key filled in.

| Variable            | Default                 |                                     |
| ------------------- | ----------------------- | ----------------------------------- |
| `SHIMANTO_API_KEY`  | required                | An admin API key (`sxk_…`)          |
| `SHIMANTO_API_URL`  | `http://localhost:4000` | The API                             |
| `SHIMANTO_SITE_URL` | `https://shimanto.xyz`  | Used for product and checkout links |

## What a key can do

A key acts as the admin who made it, with that admin's role. It **can't** create keys, manage
admins, or read or change Settings (payment, storage, email and tracking credentials). Those
endpoints are marked `@SessionOnly()` in the API. Revoking a key, letting it expire, or disabling
its admin stops it at once.

## Tools

- **Overview:** `dashboard`, `sales_report`, `recent_activity`
- **Products:** `list_products`, `get_product`, `create_product`, `update_product`,
  `set_product_status`, `set_discount`, `delete_product`, `upload_image`,
  `upload_product_file`, `list_files`
- **Coupons:** `list_coupons`, `create_coupon`, `update_coupon`, `delete_coupon`,
  `create_free_access_link`
- **Orders:** `list_orders`, `get_order`, `order_action`, `set_order_note`,
  `create_manual_order`, `delivery_action`
- **Customers:** `list_customers`, `get_customer`, `customer_action`
- **Inbox:** `list_tickets`, `get_ticket`, `reply_ticket`, `set_ticket_status`, `list_reviews`,
  `moderate_review`, `add_review`, `edit_review`, `delete_review`, `list_leads`, `get_lead`, `update_lead`

Prices you send are normal units (`49` = $49). Raw amounts the API returns are cents.
