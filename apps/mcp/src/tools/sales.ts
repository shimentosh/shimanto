import { z } from 'zod';
import {
  DANGER,
  READ,
  type Register,
  WRITE,
  cursor,
  customerId,
  findProduct,
  limit,
  money,
  orderId,
  run,
  toMinor,
} from '../helpers.js';

const orderRef = z.string().describe('Order number (e.g. 1042 or #1042) or id');
const dateRange = {
  from: z.string().optional().describe('Start date, YYYY-MM-DD. Default: 30 days ago'),
  to: z.string().optional().describe('End date, YYYY-MM-DD. Default: today'),
};

export const registerSales: Register = (server, { api }) => {
  server.registerTool(
    'dashboard',
    {
      title: 'Store dashboard',
      description:
        'The admin home in one call: revenue (all time, 30 days), orders, customers, open tickets, payments to verify, failed deliveries, pending reviews, recent orders. Amounts are in cents.',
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
        'Revenue and orders over a date range, best-selling products, and where buyers came from (first or last touch). Amounts are in cents.',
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
        action: z.enum([
          'confirm_payment',
          'reject_payment',
          'fulfill',
          'resend_confirmation',
          'refund',
          'cancel',
        ]),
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
        'For a delivery id from get_order: retry a failed one, refresh (re-check GitHub access), or revoke access.',
      inputSchema: {
        delivery: z.string().describe('Delivery id'),
        action: z.enum(['retry', 'refresh', 'revoke']),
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
        action: z.enum(['disable', 'enable', 'send_password_reset']),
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
