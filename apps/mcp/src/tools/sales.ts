import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import {
  DANGER,
  READ,
  type Register,
  WRITE,
  actionsFor,
  cursor,
  customerId,
  findProduct,
  limit,
  money,
  orderId,
  rawResult,
  readableMoney,
  run,
  show,
  toMinor,
} from '../helpers.js';

interface OrderDetail {
  number: number;
  customer: { email: string } | null;
  payments: Array<{
    id: string;
    amount: number;
    currency: string;
    manual: {
      method: { name: string; fields: unknown[] };
      state: string;
      reference: string | null;
      senderAccount: string | null;
      proof: { filename: string; mimeType: string } | null;
      submittedAt: string | null;
      duplicateOrders: number[];
    } | null;
  }>;
}

interface Quote {
  currency: string;
  subtotal: number;
  discount: number;
  total: number;
  coupon: { code: string } | null;
  couponError: string | null;
  paymentRequired: boolean;
  paymentOptions: Array<{
    type: string;
    name: string;
    description: string | null;
    manual: unknown;
  }>;
  paymentWindowHours: number;
}

const orderRef = z.string().describe('Order number (e.g. 1042 or #1042) or id');
const dateRange = {
  from: z.string().optional().describe('Start date, YYYY-MM-DD. Default: 30 days ago'),
  to: z.string().optional().describe('End date, YYYY-MM-DD. Default: today'),
};

export const registerSales: Register = (server, { api, siteUrl, access }) => {
  server.registerTool(
    'dashboard',
    {
      title: 'Store dashboard',
      description:
        'The admin home in one call: revenue (all time, 30 days), orders, customers, open tickets, payments to verify, failed deliveries, pending reviews, recent orders. Revenue is per currency.',
      inputSchema: {},
      annotations: READ,
    },
    () => run(() => api.get('/admin/dashboard')),
  );

  server.registerTool(
    'sales_report',
    {
      title: 'Sales report',
      description:
        'Revenue and orders over a date range, best-selling products, and where buyers came from (first or last touch). Revenue is per currency.',
      inputSchema: {
        ...dateRange,
        model: z.enum(['first', 'last']).optional().describe('Attribution: first or last touch'),
      },
      annotations: READ,
    },
    (query) =>
      run(async () => {
        const [sales, products, sources] = await Promise.all([
          api.get('/admin/analytics/sales', query),
          api.get('/admin/analytics/products', query),
          api.get('/admin/analytics/sources', query),
        ]);
        return { sales, products, sources };
      }),
  );

  // ───── Payments ─────

  server.registerTool(
    'payment_link',
    {
      title: 'Take a payment',
      description:
        'Prices a cart and returns a checkout link to send the buyer. They pay on that page by card, PayPal or a manual method (bKash, bank) and get the product as soon as it is paid. Can apply an existing coupon and fill in their email. Creates nothing until they pay.',
      inputSchema: {
        products: z.array(z.string()).min(1).max(10).describe('Product ids, slugs or names'),
        coupon: z.string().optional().describe('An existing coupon code'),
        email: z.string().email().optional().describe('The buyer’s email, filled in for them'),
      },
      annotations: READ,
    },
    ({ products, coupon, email }) =>
      run(async () => {
        const found = await Promise.all(products.map((p) => findProduct(api, p)));
        const hidden = found.filter((p) => p.status !== 'PUBLISHED');
        if (hidden.length) {
          throw new Error(
            `${hidden.map((p) => p.name).join(', ')} isn’t published, so it can’t be bought yet.`,
          );
        }
        const slugs = [...new Set(found.map((p) => p.slug))];
        const quote = await api.post<Quote>('/checkout/quote', {
          items: slugs.map((slug) => ({ slug })),
          ...(coupon ? { couponCode: coupon.trim().toUpperCase() } : {}),
        });
        const params = new URLSearchParams({ items: slugs.join(',') });
        if (quote.coupon) params.set('coupon', quote.coupon.code);
        if (email) params.set('email', email);
        const manual = quote.paymentOptions.some((o) => o.manual);
        return {
          link: `${siteUrl}/checkout?${params.toString()}`,
          products: found.map((p) => p.name),
          subtotal: show(quote.subtotal, quote.currency),
          discount: quote.discount ? show(quote.discount, quote.currency) : null,
          total: show(quote.total, quote.currency),
          coupon: quote.coupon?.code ?? null,
          couponError: quote.couponError,
          paymentRequired: quote.paymentRequired,
          payWith: quote.paymentOptions.map((o) => ({
            type: o.type,
            name: o.name,
            description: o.description,
          })),
          note: !quote.paymentRequired
            ? 'Nothing to pay: the buyer gets it free with this link.'
            : !quote.paymentOptions.length
              ? 'No payment method is set up for this currency yet, so the link can’t take money.'
              : manual
                ? `Manual payments must be sent within ${quote.paymentWindowHours} hours; they then wait in list_orders (toVerify) to be checked.`
                : undefined,
        };
      }),
  );

  // ───── Orders ─────

  server.registerTool(
    'list_orders',
    {
      title: 'List orders',
      description:
        'Orders, newest first. toVerify: true = manual payments waiting for you to check. q searches email or order number.',
      inputSchema: {
        status: z
          .enum(['PENDING', 'PAID', 'PROCESSING', 'COMPLETED', 'CANCELLED', 'REFUNDED'])
          .optional(),
        paymentStatus: z.enum(['PENDING', 'PAID', 'FAILED', 'REFUNDED', 'NOT_REQUIRED']).optional(),
        fulfillmentStatus: z
          .enum([
            'PENDING',
            'PROCESSING',
            'PARTIALLY_DELIVERED',
            'DELIVERED',
            'FAILED',
            'COMPLETED',
          ])
          .optional(),
        toVerify: z.boolean().optional(),
        product: z.string().optional().describe('Only orders with this product (id, slug or name)'),
        q: z.string().optional(),
        limit,
        cursor,
      },
      annotations: READ,
    },
    ({ product, ...query }) =>
      run(async () =>
        api.get('/admin/orders', {
          ...query,
          productId: product ? (await findProduct(api, product)).id : undefined,
        }),
      ),
  );

  server.registerTool(
    'get_order',
    {
      title: 'Get an order',
      description: 'One order with items, payments (and proof), deliveries, notes and history.',
      inputSchema: { order: orderRef },
      annotations: READ,
    },
    ({ order }) => run(async () => api.get(`/admin/orders/${await orderId(api, order)}`)),
  );

  server.registerTool(
    'order_action',
    {
      title: 'Act on an order',
      description: [
        'confirm_payment: a manual payment (bKash, bank…) checked and received; delivers the product.',
        'reject_payment: the manual payment was not received (needs reason).',
        'fulfill: deliver again / now.',
        'resend_confirmation: email the receipt again.',
        'refund: refund a paid order (card/PayPal refunds go back to the buyer) and revoke access.',
        'cancel: cancel an unpaid order.',
      ].join(' '),
      inputSchema: {
        order: orderRef,
        action: z.enum(
          actionsFor(access, {
            support: ['resend_confirmation', 'fulfill'],
            full: ['confirm_payment', 'reject_payment', 'refund', 'cancel'],
          }),
        ),
        reason: z.string().min(3).max(300).optional().describe('Required for reject_payment'),
      },
      annotations: DANGER,
    },
    ({ order, action, reason }) =>
      run(async () => {
        const id = await orderId(api, order);
        const path = {
          confirm_payment: 'payment/confirm',
          reject_payment: 'payment/reject',
          fulfill: 'fulfill',
          resend_confirmation: 'resend-confirmation',
          refund: 'refund',
          cancel: 'cancel',
        }[action];
        if (action === 'reject_payment' && !reason) throw new Error('Give a reason for the buyer.');
        return api.post(
          `/admin/orders/${id}/${path}`,
          action === 'reject_payment' ? { reason } : undefined,
        );
      }),
  );

  server.registerTool(
    'check_payment',
    {
      title: 'Check a bKash or bank payment',
      description:
        'For a manual payment waiting to be verified: what the buyer owes, the method, the transaction id (TrxID) and number they paid from, whether that TrxID was already used on another order, and the screenshot they sent, as an image. Compare it with the money that actually arrived, then confirm_payment or reject_payment with order_action.',
      inputSchema: { order: orderRef },
      annotations: READ,
    },
    ({ order }) =>
      run(async () => {
        const id = await orderId(api, order);
        const detail = await api.get<OrderDetail>(`/admin/orders/${id}`);
        const payment = [...detail.payments].reverse().find((p) => p.manual);
        if (!payment?.manual)
          throw new Error(`Order #${detail.number} has no bKash or bank payment.`);
        const m = payment.manual;
        const facts = {
          order: detail.number,
          customer: detail.customer?.email ?? null,
          owes: show(payment.amount, payment.currency),
          method: m.method.name,
          paidTo: m.method.fields,
          state: m.state,
          transactionId: m.reference,
          paidFrom: m.senderAccount,
          sentAt: m.submittedAt,
          warning: m.duplicateOrders.length
            ? `This transaction id was also used on order ${m.duplicateOrders.map((n) => `#${n}`).join(', ')}: likely reused. Don't confirm without checking.`
            : undefined,
          screenshot: m.proof ? m.proof.filename : 'none sent',
          next: 'Confirm only after the money shows in the account. A screenshot alone is not proof.',
        };
        const content: CallToolResult['content'] = [
          { type: 'text', text: JSON.stringify(readableMoney(facts), null, 2) },
        ];
        // Read-only keys can't open proofs (the API signs a link with a POST).
        if (m.proof && access !== 'READ') {
          const { url } = await api.post<{ url: string }>(
            `/admin/orders/${id}/payments/${payment.id}/proof`,
          );
          const image = m.proof.mimeType.startsWith('image/') ? await api.download(url) : null;
          content.push(
            image
              ? { type: 'image', data: image.base64, mimeType: m.proof.mimeType }
              : { type: 'text', text: `Proof (link works for 5 minutes): ${url}` },
          );
        }
        return rawResult({ content });
      }),
  );

  server.registerTool(
    'bulk_orders',
    {
      title: 'Act on many orders',
      description:
        'Runs one action on up to 100 orders and says which worked and why the others didn’t. confirm_payment: manual payments you have checked (delivers them). fulfill: deliver again. resend_confirmation: email receipts again. cancel: cancel unpaid orders.',
      inputSchema: {
        orders: z.array(orderRef).min(1).max(100),
        action: z.enum(['confirm_payment', 'fulfill', 'resend_confirmation', 'cancel']),
      },
      annotations: DANGER,
    },
    ({ orders, action }) =>
      run(async () => {
        const ids = await Promise.all(orders.map((o) => orderId(api, o)));
        return api.post('/admin/orders/bulk', { action: action.replace(/_/g, '-'), ids });
      }),
  );

  server.registerTool(
    'set_order_note',
    {
      title: 'Order note',
      description: 'Private admin note on an order. null clears it.',
      inputSchema: { order: orderRef, note: z.string().max(2000).nullable() },
      annotations: WRITE,
    },
    ({ order, note }) =>
      run(async () => api.patch(`/admin/orders/${await orderId(api, order)}`, { note })),
  );

  server.registerTool(
    'create_manual_order',
    {
      title: 'Create an order by hand',
      description:
        'Makes an order for someone: a gift (price 0), a sale paid outside the site (paidExternally: true), or a comp. Creates the customer if new and delivers when nothing is owed.',
      inputSchema: {
        email: z.string().email(),
        name: z.string().max(120).optional(),
        items: z
          .array(
            z.object({
              product: z.string().describe('Id, slug or name'),
              quantity: z.number().int().min(1).max(10).optional(),
              price: money('Price per unit, to override the list price').optional(),
            }),
          )
          .min(1)
          .max(10),
        coupon: z.string().optional(),
        paidExternally: z.boolean().optional().describe('Already paid by cash, bank, etc.'),
        note: z.string().max(2000).optional(),
        notifyCustomer: z.boolean().optional().describe('Email them (default true)'),
      },
      annotations: WRITE,
    },
    ({ email, name, items, coupon, ...rest }) =>
      run(async () =>
        api.post('/admin/orders', {
          customerEmail: email,
          customerName: name,
          couponCode: coupon,
          items: await Promise.all(
            items.map(async (i) => ({
              productId: (await findProduct(api, i.product)).id,
              quantity: i.quantity ?? 1,
              ...(i.price !== undefined ? { unitPrice: toMinor(i.price) } : {}),
            })),
          ),
          ...rest,
        }),
      ),
  );

  server.registerTool(
    'delivery_action',
    {
      title: 'Fix a delivery',
      description:
        'For a delivery id from get_order: retry a failed one (a LICENSE delivery asks the license server for the key again, and a revoked key is reinstated), refresh (re-check GitHub access), delivered (one you sent by hand went out), or revoke access (a LICENSE key is revoked at the license server and stops working).',
      inputSchema: {
        delivery: z.string().describe('Delivery id'),
        action: z.enum(
          actionsFor(access, { support: ['retry', 'refresh'], full: ['delivered', 'revoke'] }),
        ),
      },
      annotations: DANGER,
    },
    ({ delivery, action }) => run(() => api.post(`/admin/deliveries/${delivery}/${action}`)),
  );

  // ───── Customers ─────

  server.registerTool(
    'list_customers',
    {
      title: 'List customers',
      description: 'Customers, newest first. q searches name and email.',
      inputSchema: {
        q: z.string().optional(),
        status: z.enum(['ACTIVE', 'DISABLED']).optional(),
        limit,
        cursor,
      },
      annotations: READ,
    },
    (query) => run(() => api.get('/admin/customers', query)),
  );

  server.registerTool(
    'get_customer',
    {
      title: 'Get a customer',
      description: 'One customer: orders, products owned, tickets, where they came from.',
      inputSchema: { customer: z.string().describe('Email or id') },
      annotations: READ,
    },
    ({ customer }) =>
      run(async () => api.get(`/admin/customers/${await customerId(api, customer)}`)),
  );

  server.registerTool(
    'customer_action',
    {
      title: 'Act on a customer',
      description:
        'disable: blocks sign-in and downloads. enable: lets them back in. send_password_reset: emails a reset link.',
      inputSchema: {
        customer: z.string().describe('Email or id'),
        action: z.enum(
          actionsFor(access, { support: ['send_password_reset'], full: ['disable', 'enable'] }),
        ),
      },
      annotations: DANGER,
    },
    ({ customer, action }) =>
      run(async () => {
        const id = await customerId(api, customer);
        if (action === 'send_password_reset')
          return api.post(`/admin/customers/${id}/password-reset`);
        return api.patch(`/admin/customers/${id}`, {
          status: action === 'disable' ? 'DISABLED' : 'ACTIVE',
        });
      }),
  );
};
