import {
  type Harness,
  cookieHeader,
  createAdmin,
  createHarness,
  loginCookies,
  mailsTo,
  registerCustomer,
  resetDb,
} from './harness.js';

/**
 * License delivery: a paid order's key comes from the license server (Vibemonk's partner API),
 * filed under the order, shown to its buyer in the portal, and revoked when the order is undone.
 */
describe('License keys from the license server (e2e)', () => {
  let h: Harness;
  let admin: string;
  let buyer: string;
  let productId: string;

  const product = (body: Record<string, unknown>) =>
    h.http.post('/v1/admin/products').set('Cookie', admin).send(body);
  const checkout = (body: Record<string, unknown>, cookie: string) =>
    h.http.post('/v1/checkout').set('Cookie', cookie).send(body);

  beforeAll(async () => {
    h = await createHarness({}, { distinctClients: true });
    await resetDb(h.prisma);
    await createAdmin(h.prisma);
    admin = cookieHeader(await loginCookies(h));
    buyer = (await registerCustomer(h, 'agency@example.com', 'Rahim Agency')).cookie;
  });
  afterAll(() => h.close());

  it('needs the license server’s product before it delivers keys', async () => {
    const res = await product({
      slug: 'no-license-product',
      name: 'Nameless',
      price: 0,
      deliverLicense: true,
    }).expect(400);
    expect(JSON.stringify(res.body)).toContain('licenseProduct');

    const made = await product({
      slug: 'clientos-test',
      name: 'ClientOS',
      price: 0,
      currency: 'BDT',
      deliverLicense: true,
      licenseProduct: 'clientos',
      licenseUpdateMonths: null,
      setupGuideUrl: 'https://getclientos.com/docs/installation',
    }).expect(201);
    expect(made.body).toMatchObject({
      deliverLicense: true,
      licenseProduct: 'clientos',
      licenseUpdateMonths: null,
    });
    productId = made.body.id;
    await h.http
      .patch(`/v1/admin/products/${productId}`)
      .set('Cookie', admin)
      .send({ licenseProduct: null })
      .expect(422);
    await h.http.post(`/v1/admin/products/${productId}/publish`).set('Cookie', admin).expect(200);
    const pub = await h.http.get('/v1/products/clientos-test').expect(200);
    expect(pub.body.deliveryMethods).toEqual(['LICENSE']);
  });

  it('issues the key once paid, files it under the order and emails it', async () => {
    const res = await checkout({ items: [{ slug: 'clientos-test' }] }, buyer).expect(200);
    const number = res.body.orderNumber as number;
    const order = await h.prisma.order.findUniqueOrThrow({
      where: { number },
      include: { deliveries: true },
    });
    expect(order).toMatchObject({ status: 'COMPLETED', fulfillmentStatus: 'COMPLETED' });
    expect(order.deliveries).toMatchObject([
      {
        type: 'LICENSE',
        status: 'READY',
        licenseRef: `shimanto-${number}-1`,
        licenseLast4: '0001',
      },
    ]);
    // Sealed at rest, never the key itself.
    expect(order.deliveries[0]!.licenseKeySealed).not.toContain('CLOS-');
    expect(h.licenses.issued).toEqual([
      {
        ref: `shimanto-${number}-1`,
        input: {
          product: 'clientos',
          buyer: { email: 'agency@example.com', name: 'Rahim Agency' },
          updateMonths: null,
          note: `ClientOS, order #${number}`,
        },
      },
    ]);

    const mail = mailsTo(h, 'agency@example.com').find((m) => m.subject.includes('license key'));
    expect(mail?.subject).toBe('Your ClientOS license key');
    expect(mail?.text).toContain('CLOS-AAAA-BBBB-CCCC-0001');
    expect(mail?.text).toContain('Updates: For life');
    expect(mail?.text).toContain('https://getclientos.com/docs/installation');

    // Running fulfillment again asks for the same ref and changes nothing.
    await h.jobs.enqueue('fulfillment.run', { orderId: order.id });
    expect(h.licenses.issued).toHaveLength(1);
    expect(
      mailsTo(h, 'agency@example.com').filter((m) => m.subject.includes('license key')),
    ).toHaveLength(1);
  });

  it('shows the buyer their key, where it runs, and lets them release it', async () => {
    const order = await h.prisma.order.findFirstOrThrow({
      where: { customer: { email: 'agency@example.com' } },
      include: { deliveries: true },
    });
    const delivery = order.deliveries[0]!;
    const ref = delivery.licenseRef!;

    const before = await h.http
      .get(`/v1/account/orders/${order.number}`)
      .set('Cookie', buyer)
      .expect(200);
    expect(before.body.deliveries[0].license).toMatchObject({
      key: 'CLOS-AAAA-BBBB-CCCC-0001',
      status: 'active',
      updatesUntil: null,
      activation: null,
      live: true,
    });
    expect(before.body.deliveries[0].license.installCommand).toContain('--license-key CLOS-');
    expect(before.body.deliveries[0].license).toMatchObject({
      productSlug: 'clientos',
      installer: true,
    });

    // The installer kit: a fresh short link from the license server, for the buyer only.
    const kit = await h.http
      .post(`/v1/account/deliveries/${delivery.id}/installer`)
      .set('Cookie', buyer)
      .expect(200);
    expect(kit.body).toEqual({
      url: 'https://bucket.test/releases/clientos/1.4.0/kit.tar.gz?sig=get',
      filename: 'clientos-kit-1.4.0.tar.gz',
      version: '1.4.0',
      size: 2048,
      sha256: '3'.repeat(64),
    });
    h.licenses.failNext = 'The license server could not be reached: timeout';
    const down = await h.http
      .post(`/v1/account/deliveries/${delivery.id}/installer`)
      .set('Cookie', buyer)
      .expect(422);
    expect(down.body.message).toBe(
      'The license server couldn’t be reached. Try again in a minute.',
    );

    const notActive = await h.http
      .post(`/v1/account/deliveries/${delivery.id}/release`)
      .set('Cookie', buyer)
      .expect(422);
    expect(notActive.body.message).toBe('This key is not active anywhere.');

    h.licenses.activate(ref, 'portal.rahim.agency');
    const products = await h.http.get('/v1/account/products').set('Cookie', buyer).expect(200);
    expect(products.body[0].deliveries[0].license.activation).toMatchObject({
      domain: 'portal.rahim.agency',
    });

    // Someone else's session can't see or move it.
    const other = (await registerCustomer(h, 'other@example.com')).cookie;
    await h.http
      .post(`/v1/account/deliveries/${delivery.id}/release`)
      .set('Cookie', other)
      .expect(422);
    await h.http.get(`/v1/account/orders/${order.number}`).set('Cookie', other).expect(404);
    await h.http
      .post(`/v1/account/deliveries/${delivery.id}/installer`)
      .set('Cookie', other)
      .expect(422);

    const released = await h.http
      .post(`/v1/account/deliveries/${delivery.id}/release`)
      .set('Cookie', buyer)
      .expect(200);
    expect(released.body.license).toMatchObject({ activation: null, live: true });

    // The license server down: the key still shows, without where it runs.
    h.licenses.failNext = 'down';
    const offline = await h.http
      .get(`/v1/account/orders/${order.number}`)
      .set('Cookie', buyer)
      .expect(200);
    expect(offline.body.deliveries[0].license).toMatchObject({
      key: 'CLOS-AAAA-BBBB-CCCC-0001',
      live: false,
      activation: null,
    });
  });

  it('fails visibly when the license server is unreachable, and a retry gets the key', async () => {
    const second = await registerCustomer(h, 'second@example.com', 'Second Agency');
    h.licenses.failNext = 'The license server could not be reached: timeout';
    const res = await checkout({ items: [{ slug: 'clientos-test' }] }, second.cookie).expect(200);
    const order = await h.prisma.order.findUniqueOrThrow({
      where: { number: res.body.orderNumber },
      include: { deliveries: true },
    });
    expect(order.fulfillmentStatus).toBe('FAILED');
    expect(order.deliveries[0]).toMatchObject({
      status: 'FAILED',
      lastError: 'The license server could not be reached: timeout',
      licenseKeySealed: null,
    });
    const portal = await h.http
      .get(`/v1/account/orders/${order.number}`)
      .set('Cookie', second.cookie)
      .expect(200);
    expect(portal.body.deliveries[0].license).toBeNull();

    const retried = await h.http
      .post(`/v1/admin/deliveries/${order.deliveries[0]!.id}/retry`)
      .set('Cookie', admin)
      .expect(200);
    expect(retried.body).toMatchObject({
      type: 'LICENSE',
      status: 'READY',
      licenseRef: `shimanto-${order.number}-1`,
      licenseLast4: '0002',
    });
  });

  it('revokes the key at the license server when the order is cancelled', async () => {
    const order = await h.prisma.order.findFirstOrThrow({
      where: { customer: { email: 'agency@example.com' } },
      include: { deliveries: true },
    });
    const ref = order.deliveries[0]!.licenseRef!;
    await h.http.post(`/v1/admin/orders/${order.id}/cancel`).set('Cookie', admin).expect(200);
    expect(h.licenses.licenses.get(ref)).toMatchObject({
      status: 'revoked',
      revokedReason: 'cancelled',
    });
    expect(
      await h.prisma.delivery.findUniqueOrThrow({ where: { id: order.deliveries[0]!.id } }),
    ).toMatchObject({ status: 'REVOKED' });
    const portal = await h.http
      .get(`/v1/account/orders/${order.number}`)
      .set('Cookie', buyer)
      .expect(200);
    expect(portal.body.deliveries[0].license).toBeNull();

    // Given back by an admin: the same key, reinstated.
    await h.prisma.order.update({ where: { id: order.id }, data: { status: 'COMPLETED' } });
    await h.http
      .post(`/v1/admin/deliveries/${order.deliveries[0]!.id}/retry`)
      .set('Cookie', admin)
      .expect(200);
    expect(h.licenses.licenses.get(ref)).toMatchObject({ status: 'active' });
    expect(h.licenses.issued.filter((i) => i.ref === ref)).toHaveLength(1);
  });

  it('still issues a key after a product moves from sent-by-hand to license delivery', async () => {
    await h.http
      .patch(`/v1/admin/products/${productId}`)
      .set('Cookie', admin)
      .send({ deliverManual: true, deliverLicense: false, manualNote: 'By email' })
      .expect(200);
    const third = await registerCustomer(h, 'third@example.com');
    const res = await checkout({ items: [{ slug: 'clientos-test' }] }, third.cookie).expect(200);
    const order = await h.prisma.order.findUniqueOrThrow({
      where: { number: res.body.orderNumber },
      include: { deliveries: true },
    });
    expect(order.deliveries).toMatchObject([{ type: 'MANUAL', status: 'PENDING' }]);

    await h.http
      .patch(`/v1/admin/products/${productId}`)
      .set('Cookie', admin)
      .send({ deliverManual: false, deliverLicense: true })
      .expect(200);
    await h.jobs.enqueue('fulfillment.run', { orderId: order.id });
    const after = await h.prisma.delivery.findMany({
      where: { orderId: order.id },
      orderBy: { createdAt: 'asc' },
    });
    expect(after).toMatchObject([
      { type: 'MANUAL', status: 'REVOKED' },
      { type: 'LICENSE', status: 'READY' },
    ]);
    expect(await h.prisma.order.findUniqueOrThrow({ where: { id: order.id } })).toMatchObject({
      status: 'COMPLETED',
    });
  });
});
