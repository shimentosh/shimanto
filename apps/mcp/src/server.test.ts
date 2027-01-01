import { describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createServer } from './server.js';

const product = {
  id: 'p1',
  slug: 'content-os',
  name: 'Content OS',
  status: 'PUBLISHED',
  visibility: 'LISTED',
  featured: true,
  price: 4900,
  compareAtPrice: null,
  currency: 'USD',
  badge: null,
  cover: null,
  gallery: [],
  sales: { orders: 3, revenue: 14700 },
};

type Call = { method: string; path: string; body?: unknown; auth: string | null };

async function setup(
  handler?: (call: Call) => Response | undefined,
  options: Partial<Parameters<typeof createServer>[0]> = {},
) {
  const calls: Call[] = [];
  const fakeFetch = (async (input: URL | string, init?: RequestInit) => {
    const url = new URL(String(input));
    const call: Call = {
      method: init?.method ?? 'GET',
      path: url.pathname + url.search,
      body: typeof init?.body === 'string' ? JSON.parse(init.body) : init?.body,
      auth: new Headers(init?.headers).get('authorization'),
    };
    calls.push(call);
    const custom = handler?.(call);
    if (custom) return custom;
    if (call.path === '/v1/admin/products') return Response.json([product]);
    if (call.method === 'PATCH' || call.method === 'POST')
      return Response.json({ ...product, ...(call.body as object) });
    return Response.json({});
  }) as typeof fetch;

  const server = createServer({
    apiUrl: 'http://api.test',
    apiKey: 'sxk_test',
    siteUrl: 'https://shimanto.xyz',
    fetch: fakeFetch,
    ...options,
  });
  const client = new Client({ name: 'test', version: '1' });
  const [a, b] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(a), client.connect(b)]);
  const call = async (name: string, args: Record<string, unknown> = {}) => {
    const res = (await client.callTool({ name, arguments: args })) as {
      isError?: boolean;
      content: Array<{ text: string }>;
    };
    return { isError: Boolean(res.isError), text: res.content[0]!.text };
  };
  return { client, calls, call };
}

describe('shimanto MCP server', () => {
  it('offers the store tools and marks destructive ones', async () => {
    const { client } = await setup();
    const { tools } = await client.listTools();
    const names = tools.map((t) => t.name);
    expect(names).toEqual(
      expect.arrayContaining([
        'dashboard',
        'list_products',
        'create_product',
        'set_discount',
        'create_free_access_link',
        'order_action',
        'reply_ticket',
        'moderate_review',
        'post_update',
        'list_updates',
        'write_article',
      ]),
    );
    expect(tools.find((t) => t.name === 'order_action')?.annotations?.destructiveHint).toBe(true);
    expect(tools.find((t) => t.name === 'list_products')?.annotations?.readOnlyHint).toBe(true);
  });

  it('signs every request with the API key', async () => {
    const { call, calls } = await setup();
    await call('list_products');
    expect(calls[0]).toMatchObject({ path: '/v1/admin/products', auth: 'Bearer sxk_test' });
  });

  it('puts a product on sale by percent, keeping the regular price', async () => {
    const { call, calls } = await setup();
    const res = await call('set_discount', { product: 'content os', percent: 20 });
    expect(res.isError).toBe(false);
    expect(calls.at(-1)).toMatchObject({
      method: 'PATCH',
      path: '/v1/admin/products/p1',
      body: { price: 3920, compareAtPrice: 4900 },
    });
    expect(JSON.parse(res.text)).toMatchObject({ discount: '20% off', price: '39.20 USD' });
  });

  it('ends a sale by going back to the regular price', async () => {
    const { call, calls } = await setup((c) =>
      c.path === '/v1/admin/products'
        ? Response.json([{ ...product, price: 2900, compareAtPrice: 4900 }])
        : undefined,
    );
    await call('set_discount', { product: 'content-os', end: true });
    expect(calls.at(-1)?.body).toEqual({ price: 4900, compareAtPrice: null });
  });

  it('takes prices in normal units and sends cents', async () => {
    const { call, calls } = await setup();
    await call('create_product', { name: 'Notion Template Pack', price: 19.99 });
    expect(calls.at(-1)).toMatchObject({
      method: 'POST',
      path: '/v1/admin/products',
      body: { name: 'Notion Template Pack', slug: 'notion-template-pack', price: 1999 },
    });
  });

  it('passes payment methods and automatic coupons through', async () => {
    const { call, calls } = await setup();
    await call('update_product', {
      product: 'content-os',
      paymentMethods: ['stripe', 'manual:bkash'],
    });
    expect(calls.at(-1)?.body).toEqual({ paymentMethods: ['stripe', 'manual:bkash'] });
    await call('create_coupon', {
      code: 'first100',
      type: 'fixed',
      value: 10,
      usageLimit: 100,
      autoApply: true,
    });
    expect(calls.at(-1)?.body).toMatchObject({ code: 'FIRST100', value: 1000, autoApply: true });
  });

  it('adds a real review to a product, shown via its source', async () => {
    const { call, calls } = await setup();
    await call('add_review', {
      product: 'content-os',
      rating: 5,
      body: 'Views tripled in a month.',
      displayName: 'Rafi H.',
      source: 'Facebook',
      date: '2026-11-02',
    });
    expect(calls.at(-1)).toMatchObject({
      method: 'POST',
      path: '/v1/admin/reviews',
      body: {
        productId: 'p1',
        rating: 5,
        source: 'Facebook',
        date: '2026-11-02',
        status: 'APPROVED',
      },
    });
  });

  it('marks a product as coming soon', async () => {
    const { call, calls } = await setup();
    await call('update_product', { product: 'content-os', comingSoon: true });
    expect(calls.at(-1)).toMatchObject({ method: 'PATCH', body: { comingSoon: true } });
  });

  it('makes a one-person free access link for a product', async () => {
    const { call, calls } = await setup();
    const res = JSON.parse(
      (await call('create_free_access_link', { product: 'content-os', code: 'gift-nadia' })).text,
    );
    expect(calls.at(-1)?.body).toMatchObject({
      code: 'GIFT-NADIA',
      type: 'PERCENT',
      value: 100,
      usageLimit: 1,
      productIds: ['p1'],
    });
    expect(res.link).toBe('https://shimanto.xyz/checkout?items=content-os&coupon=GIFT-NADIA');
  });

  it('finds an order by its number', async () => {
    const { call, calls } = await setup((c) =>
      c.path.startsWith('/v1/admin/orders?')
        ? Response.json({ items: [{ id: 'o9', number: 1042 }], nextCursor: null })
        : undefined,
    );
    await call('get_order', { order: '#1042' });
    expect(calls.at(-1)?.path).toBe('/v1/admin/orders/o9');
  });

  it('returns API errors as readable tool errors', async () => {
    const { call } = await setup((c) =>
      c.method === 'DELETE'
        ? Response.json(
            { message: 'This product has orders. Archive it instead.' },
            { status: 409 },
          )
        : undefined,
    );
    const res = await call('delete_product', { product: 'content-os' });
    expect(res).toEqual({ isError: true, text: 'This product has orders. Archive it instead.' });
  });

  it('explains a bad or revoked key', async () => {
    const { call } = await setup(() =>
      Response.json({ message: 'Invalid or revoked API key' }, { status: 401 }),
    );
    const res = await call('dashboard');
    expect(res.isError).toBe(true);
    expect(res.text).toContain('wrong, revoked or expired');
  });

  it('offers a support key only reads and support actions', async () => {
    const { client } = await setup(undefined, { access: 'SUPPORT' });
    const { tools } = await client.listTools();
    const names = tools.map((t) => t.name);
    expect(names).toEqual(
      expect.arrayContaining(['payment_link', 'reply_ticket', 'order_action', 'list_orders']),
    );
    expect(names).not.toContain('create_product');
    expect(names).not.toContain('post_update');
    expect(names).not.toContain('set_discount');
    expect(names).not.toContain('create_coupon');
    const action = tools.find((t) => t.name === 'order_action')?.inputSchema.properties?.action as {
      enum: string[];
    };
    expect(action.enum).toEqual(['resend_confirmation', 'fulfill']);
  });

  it('offers a read-only key no changes at all', async () => {
    const { client } = await setup(undefined, { access: 'READ' });
    const { tools } = await client.listTools();
    expect(tools.every((t) => t.annotations?.readOnlyHint === true)).toBe(true);
    expect(tools.map((t) => t.name)).toContain('payment_link');
  });

  it('prices a cart and returns a checkout link to take a payment', async () => {
    const { call, calls } = await setup((c) =>
      c.path === '/v1/checkout/quote'
        ? Response.json({
            currency: 'USD',
            items: [],
            subtotal: 4900,
            discount: 980,
            total: 3920,
            coupon: { code: 'SAVE20', type: 'PERCENT', value: 20 },
            couponError: null,
            paymentRequired: true,
            requiresGithub: false,
            paymentOptions: [
              { id: 'stripe', type: 'STRIPE', name: 'Card', description: null, manual: null },
            ],
            paymentWindowHours: 24,
          })
        : undefined,
    );
    const res = JSON.parse(
      (
        await call('payment_link', {
          products: ['content os'],
          coupon: 'save20',
          email: 'rafi@example.com',
        })
      ).text,
    );
    expect(calls.at(-1)).toMatchObject({
      method: 'POST',
      path: '/v1/checkout/quote',
      body: { items: [{ slug: 'content-os' }], couponCode: 'SAVE20' },
    });
    expect(res).toMatchObject({
      link: 'https://shimanto.xyz/checkout?items=content-os&coupon=SAVE20&email=rafi%40example.com',
      total: '39.20 USD',
      payWith: [{ name: 'Card' }],
    });
  });

  it('never reads local files when hosted', async () => {
    const { call, calls } = await setup(undefined, { allowLocalFiles: false });
    const res = await call('upload_image', { source: '/app/.env', alt: 'x' });
    expect(res.isError).toBe(true);
    expect(res.text).toContain('https URL');
    expect(calls.some((c) => c.path.includes('media'))).toBe(false);
  });

  it('returns money in taka and dollars, never paisa or cents', async () => {
    const { call } = await setup((c) => {
      if (c.path === '/v1/admin/dashboard')
        return Response.json({
          revenue: { BDT: 1437600, USD: 500 },
          revenueLast30Days: { BDT: 1437600 },
          orders: 24,
          products: { published: 3, total: 3 },
          recentOrders: [
            {
              number: 1042,
              currency: 'BDT',
              total: 59900,
              items: [{ unitPrice: 59900, quantity: 1 }],
            },
          ],
        });
      if (c.path === '/v1/admin/coupons')
        return Response.json([
          { code: 'SAVE20', type: 'PERCENT', value: 20, currency: null },
          { code: 'TAKA100', type: 'FIXED', value: 10000, currency: 'BDT' },
        ]);
      return undefined;
    });
    const dash = JSON.parse((await call('dashboard')).text);
    expect(dash.revenue).toEqual({ BDT: '14,376.00 BDT', USD: '5.00 USD' });
    expect(dash.orders).toBe(24);
    expect(dash.products).toEqual({ published: 3, total: 3 });
    expect(dash.recentOrders[0]).toMatchObject({
      number: 1042,
      total: '599.00 BDT',
      items: [{ unitPrice: '599.00 BDT', quantity: 1 }],
    });
    const coupons = JSON.parse((await call('list_coupons')).text);
    expect(coupons[0].value).toBe(20);
    expect(coupons[1].value).toBe('100.00 BDT');
  });

  it('shows a bKash payment with its screenshot, and flags a reused transaction id', async () => {
    const { client, calls } = await setup((c) => {
      if (c.path.startsWith('/v1/admin/orders?'))
        return Response.json({ items: [{ id: 'o9', number: 1042 }], nextCursor: null });
      if (c.path === '/v1/admin/orders/o9')
        return Response.json({
          number: 1042,
          customer: { email: 'rafi@example.com' },
          payments: [
            {
              id: 'pay1',
              amount: 59900,
              currency: 'BDT',
              manual: {
                method: { name: 'bKash', fields: [] },
                state: 'SUBMITTED',
                reference: 'TRX123',
                senderAccount: '01700000000',
                proof: { filename: 'proof.png', mimeType: 'image/png' },
                submittedAt: '2026-12-04T10:00:00Z',
                duplicateOrders: [1040],
              },
            },
          ],
        });
      if (c.path === '/v1/admin/orders/o9/payments/pay1/proof')
        return Response.json({ url: 'https://files.test/proof.png' });
      if (c.path === '/proof.png') return new Response(new Uint8Array([137, 80, 78, 71]));
      return undefined;
    });
    const res = (await client.callTool({
      name: 'check_payment',
      arguments: { order: '1042' },
    })) as {
      content: Array<{ type: string; text?: string; data?: string; mimeType?: string }>;
    };
    const facts = JSON.parse(res.content[0]!.text!);
    expect(facts).toMatchObject({ owes: '599.00 BDT', transactionId: 'TRX123' });
    expect(facts.warning).toContain('#1040');
    expect(res.content[1]).toMatchObject({ type: 'image', mimeType: 'image/png' });
    expect(calls.some((c) => c.method === 'POST' && c.path.endsWith('/confirm'))).toBe(false);
  });

  it('confirms many checked payments at once', async () => {
    const { call, calls } = await setup((c) =>
      c.path.startsWith('/v1/admin/orders?')
        ? Response.json({
            items: [
              { id: 'o1', number: 1041 },
              { id: 'o2', number: 1042 },
            ],
            nextCursor: null,
          })
        : undefined,
    );
    await call('bulk_orders', { orders: ['#1041', '#1042'], action: 'confirm_payment' });
    expect(calls.at(-1)).toMatchObject({
      method: 'POST',
      path: '/v1/admin/orders/bulk',
      body: { action: 'confirm-payment', ids: ['o1', 'o2'] },
    });
  });
});
