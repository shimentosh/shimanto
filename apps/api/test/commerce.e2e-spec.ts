import sharp from 'sharp';
import { ManualPaymentsService } from '../src/commerce/manual-payments.service.js';
import {
  type Harness,
  cookieHeader,
  createAdmin,
  createHarness,
  lastMailTo,
  loginCookies,
  mailsTo,
  registerCustomer,
  resetDb,
  setCookies,
  tokenFrom,
} from './harness.js';

const PDF = Buffer.from('%PDF-1.4\n% deliverable\n');
const bkash = {
  id: 'bkash',
  kind: 'MOBILE_WALLET',
  name: 'bKash',
  enabled: true,
  description: 'Send Money from any bKash account',
  logoId: null,
  qrId: null,
  fields: [{ label: 'bKash number', value: '01700000000' }],
  instructions: 'Open bKash and choose Send Money.\nSend the exact amount.',
  referenceLabel: 'Transaction ID (TrxID)',
  senderLabel: 'bKash number you sent from',
  proof: 'OPTIONAL',
  currencies: ['BDT'],
};
const bank = {
  ...bkash,
  id: 'bank',
  kind: 'BANK_TRANSFER',
  name: 'Bank transfer',
  description: null,
  fields: [
    { label: 'Account name', value: 'Shimanto' },
    { label: 'Account number', value: '1234567890' },
  ],
  instructions: 'Transfer the exact amount.',
  referenceLabel: 'Transfer reference',
  senderLabel: 'Account you paid from',
  currencies: [],
};
const ZIP = Buffer.concat([Buffer.from('PK\x03\x04', 'binary'), Buffer.alloc(64, 1)]);

describe('Store: files, products, checkout, orders (e2e)', () => {
  let h: Harness;
  let admin: string;
  let guideFileId: string;
  let starterId: string;
  let contentOsId: string;

  const media = (buffer: Buffer, name: string, fields: Record<string, string> = {}) => {
    let req = h.http.post('/v1/admin/media').set('Cookie', admin).attach('file', buffer, name);
    for (const [k, v] of Object.entries(fields)) req = req.field(k, v);
    return req;
  };
  const uploadFile = (buffer: Buffer, name: string, fields: Record<string, string> = {}) => {
    let req = h.http.post('/v1/admin/files').set('Cookie', admin).attach('file', buffer, name);
    for (const [k, v] of Object.entries(fields)) req = req.field(k, v);
    return req;
  };
  const product = (body: Record<string, unknown>) =>
    h.http.post('/v1/admin/products').set('Cookie', admin).send(body);
  const publish = (id: string) =>
    h.http.post(`/v1/admin/products/${id}/publish`).set('Cookie', admin);
  const checkout = (body: Record<string, unknown>, cookie?: string) => {
    const req = h.http.post('/v1/checkout');
    if (cookie) req.set('Cookie', cookie);
    return req.send(body);
  };
  const webhook = (event: Record<string, unknown>, signature = 'valid') =>
    h.http.post('/v1/webhooks/stripe').set('stripe-signature', signature).send(event);
  const guestCookie = async (email: string) => {
    // The newest sign-in link (a newer one voids older ones).
    const token = tokenFrom(
      mailsTo(h, email)
        .filter((m) => m.text.includes('/auth/link?token='))
        .at(-1),
      '/auth/link',
    );
    const res = await h.http.post('/v1/customer/auth/link').send({ token }).expect(200);
    return cookieHeader(setCookies(res), ['sx_cs']);
  };

  beforeAll(async () => {
    h = await createHarness({}, { distinctClients: true });
    await resetDb(h.prisma);
    await createAdmin(h.prisma);
    admin = cookieHeader(await loginCookies(h));
  });
  afterAll(() => h.close());

  describe('media library', () => {
    it('rejects disguised files (e.g. SVG, which can carry scripts)', async () => {
      const svg = Buffer.from(
        '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
      );
      await media(svg, 'logo.png').expect(422);
    });

    it('requires alt text for public images and builds variants', async () => {
      const png = await sharp({
        create: { width: 1200, height: 800, channels: 3, background: '#8FD464' },
      })
        .png()
        .toBuffer();
      await media(png, 'cover.png').expect(422);
      const res = await media(png, 'cover.png', { alt: 'Green cover art' }).expect(201);
      expect(res.body.variants.map((v: { width: number }) => v.width)).toEqual([480, 960]);
    });
  });

  describe('private R2 files', () => {
    it('uploads deliverables privately with metadata, never a public URL', async () => {
      const res = await uploadFile(PDF, 'Founder Guide v2.PDF').expect(201);
      expect(res.body).toMatchObject({
        filename: 'Founder-Guide-v2.pdf',
        mimeType: 'application/pdf',
        size: PDF.length,
        uploadedBy: 'admin@shimanto.test',
        products: [],
      });
      expect(res.body.key).toMatch(/^private\/files\/\d{4}\/\d{2}\/[\w-]+\/Founder-Guide-v2\.pdf$/);
      expect(res.body.url).toBeUndefined();
      expect(h.storage.objects.get(res.body.key)?.body.equals(PDF)).toBe(true);
      guideFileId = res.body.id;
    });

    it('keeps any extension for software builds and archives', async () => {
      const res = await uploadFile(ZIP, 'app-1.2.0.tar.gz').expect(201);
      expect(res.body.filename).toBe('app-1.2.0.tar.gz');
      expect(res.body.mimeType).toBe('application/zip');
    });

    it('searches, renames and gives admins a short-lived preview link', async () => {
      const list = await h.http.get('/v1/admin/files?q=founder').set('Cookie', admin).expect(200);
      expect(list.body.items.map((f: { id: string }) => f.id)).toEqual([guideFileId]);
      const renamed = await h.http
        .patch(`/v1/admin/files/${guideFileId}`)
        .set('Cookie', admin)
        .send({ filename: 'founder-guide.pdf' })
        .expect(200);
      expect(renamed.body.filename).toBe('founder-guide.pdf');
      const url = await h.http
        .post(`/v1/admin/files/${guideFileId}/download`)
        .set('Cookie', admin)
        .expect(200);
      expect(url.body.url).toMatch(/^https:\/\/storage\.test\/private\/files\/.+signed=1/);
    });

    it('also manages private files uploaded before the Files page existed', async () => {
      const legacy = await media(PDF, 'old-guide.pdf', { visibility: 'private' }).expect(201);
      const list = await h.http.get('/v1/admin/files?q=old-guide').set('Cookie', admin).expect(200);
      expect(list.body.items.map((f: { id: string }) => f.id)).toEqual([legacy.body.id]);
      await h.http.delete(`/v1/admin/files/${legacy.body.id}`).set('Cookie', admin).expect(204);
    });

    it('is admin-only', async () => {
      await h.http.get('/v1/admin/files').expect(401);
      const { cookie } = await registerCustomer(h, 'nosy@buyer.test');
      await h.http.get('/v1/admin/files').set('Cookie', cookie).expect(401);
    });
  });

  describe('products', () => {
    it('validates delivery configuration and publish rules', async () => {
      await product({ slug: 'repo-kit', name: 'Repo', price: 0, deliverGithub: true }).expect(400);
      const empty = await product({ slug: 'empty', name: 'Empty', price: 0 }).expect(201);
      expect((await publish(empty.body.id).expect(422)).body.message).toContain(
        'Choose how buyers receive',
      );
      await h.http
        .patch(`/v1/admin/products/${empty.body.id}`)
        .set('Cookie', admin)
        .send({ deliverFiles: true })
        .expect(200);
      expect((await publish(empty.body.id).expect(422)).body.message).toContain(
        'Attach at least one file',
      );
      await product({ slug: 'cheap', name: 'Cheap', price: 1000, compareAtPrice: 900 }).expect(400);
    });

    it('publishes products with files and exposes only public fields', async () => {
      const starter = await product({
        slug: 'starter-kit',
        name: 'Starter Kit',
        summary: 'Free kit',
        type: 'DIGITAL_PRODUCT',
        price: 0,
        features: ['30 templates'],
        deliverFiles: true,
      }).expect(201);
      starterId = starter.body.id;
      await h.http
        .post(`/v1/admin/files/${guideFileId}/attach`)
        .set('Cookie', admin)
        .send({ productId: starterId, label: 'Founder guide', version: '2.0' })
        .expect(200);
      await publish(starterId).expect(200);
      expect(h.jobs.history).toContainEqual({
        name: 'web.revalidate',
        data: { tags: ['products', 'products:starter-kit'] },
      });

      const os = await product({
        slug: 'content-os',
        name: 'Content OS',
        type: 'SOFTWARE',
        price: 4900,
        compareAtPrice: 6900,
        version: '1.4.0',
        deliverFiles: true,
        files: [{ mediaId: guideFileId, label: 'Content OS guide' }],
      }).expect(201);
      contentOsId = os.body.id;
      expect(os.body.files[0]).toMatchObject({
        label: 'Content OS guide',
        filename: 'founder-guide.pdf',
      });
      await publish(contentOsId).expect(200);

      const pub = await h.http.get('/v1/products/content-os').expect(200);
      expect(pub.body).toMatchObject({
        name: 'Content OS',
        type: 'SOFTWARE',
        price: 4900,
        compareAtPrice: 6900,
        version: '1.4.0',
        deliveryMethods: ['R2'],
        fileCount: 1,
        requiresGithub: false,
      });
      expect(JSON.stringify(pub.body)).not.toMatch(/private\/|mediaId|githubOwner/);
      await h.http.get('/v1/products/empty').expect(404);
    });

    it('duplicates a product as a draft with a free slug, files and all', async () => {
      const dup = () =>
        h.http.post(`/v1/admin/products/${contentOsId}/duplicate`).set('Cookie', admin);
      const first = await dup().expect(201);
      expect(first.body).toMatchObject({
        slug: 'content-os-copy',
        name: 'Content OS (copy)',
        status: 'DRAFT',
        price: 4900,
        compareAtPrice: 6900,
        version: '1.4.0',
        deliverFiles: true,
        sales: 0,
      });
      expect(first.body.files).toMatchObject([{ label: 'Content OS guide' }]);
      const second = await dup().expect(201);
      expect(second.body.slug).toBe('content-os-copy-2');
      // A draft: not in the store until it's published.
      await h.http.get('/v1/products/content-os-copy').expect(404);
      for (const copy of [first, second]) {
        await h.http.delete(`/v1/admin/products/${copy.body.id}`).set('Cookie', admin).expect(204);
      }
      await h.http.post('/v1/admin/products/missing/duplicate').set('Cookie', admin).expect(404);
    });

    it('keeps attached files from being deleted', async () => {
      await h.http.delete(`/v1/admin/files/${guideFileId}`).set('Cookie', admin).expect(422);
    });
  });

  describe('$0 checkout', () => {
    it('quotes from the database, not the browser', async () => {
      const res = await h.http
        .post('/v1/checkout/quote')
        .send({ items: [{ slug: 'content-os', price: 1 }] })
        .expect(200);
      expect(res.body).toMatchObject({ total: 4900, paymentRequired: true, couponError: null });
    });

    it('confirms and fulfils a free order through the normal pipeline', async () => {
      const res = await checkout({
        items: [{ slug: 'starter-kit' }],
        email: 'Fan@Example.com',
        name: 'Fan',
      }).expect(200);
      // A new account is signed in straight away, even without a password.
      expect(res.body).toMatchObject({ kind: 'complete', signedIn: true });
      const session = cookieHeader(setCookies(res), ['sx_cs']);
      await h.http.get('/v1/account/orders').set('Cookie', session).expect(200);

      const order = await h.prisma.order.findUniqueOrThrow({
        where: { number: res.body.orderNumber },
        include: { items: true, deliveries: true, payments: true, customer: true },
      });
      expect(order).toMatchObject({
        status: 'COMPLETED',
        paymentStatus: 'NOT_REQUIRED',
        fulfillmentStatus: 'COMPLETED',
        provider: 'FREE',
        source: 'CHECKOUT',
        total: 0,
      });
      expect(order.customer.email).toBe('fan@example.com');
      expect(order.items[0]).toMatchObject({
        productName: 'Starter Kit',
        productSlug: 'starter-kit',
        total: 0,
      });
      expect(order.deliveries).toMatchObject([{ type: 'R2', status: 'READY' }]);
      expect(order.payments).toEqual([]);

      const subjects = mailsTo(h, 'fan@example.com').map((m) => m.subject);
      expect(subjects).toEqual([
        'Welcome — your account is ready',
        expect.stringContaining(`#${order.number}`),
        'Your download is ready: Starter Kit',
      ]);
    });

    it('waits on a product sent by hand until an admin marks it delivered', async () => {
      const kit = await product({
        slug: 'license-kit',
        name: 'License Kit',
        price: 0,
        deliverManual: true,
        manualNote: 'Your license key by email within one working day.',
      }).expect(201);
      await publish(kit.body.id).expect(200);
      const pub = await h.http.get('/v1/products/license-kit').expect(200);
      expect(pub.body).toMatchObject({
        deliveryMethods: ['MANUAL'],
        requiresGithub: false,
        manualNote: 'Your license key by email within one working day.',
      });

      const res = await checkout({
        items: [{ slug: 'license-kit' }],
        email: 'hands@example.com',
        name: 'Hands',
      }).expect(200);
      const where = { number: res.body.orderNumber };
      const order = await h.prisma.order.findUniqueOrThrow({
        where,
        include: { deliveries: true },
      });
      expect(order).toMatchObject({ status: 'PROCESSING', fulfillmentStatus: 'PROCESSING' });
      expect(order.deliveries).toMatchObject([{ type: 'MANUAL', status: 'PENDING' }]);
      const confirmation = mailsTo(h, 'hands@example.com').find((m) =>
        m.subject.includes(`#${order.number}`),
      );
      expect(confirmation?.text).toContain('License Kit: Your license key by email');

      const id = order.deliveries[0]!.id;
      await h.http.post(`/v1/admin/deliveries/${id}/retry`).set('Cookie', admin).expect(422);
      const done = await h.http
        .post(`/v1/admin/deliveries/${id}/delivered`)
        .set('Cookie', admin)
        .expect(200);
      expect(done.body).toMatchObject({ type: 'MANUAL', status: 'READY' });
      expect(await h.prisma.order.findUniqueOrThrow({ where })).toMatchObject({
        status: 'COMPLETED',
        fulfillmentStatus: 'COMPLETED',
      });
    });

    it('never duplicates a free claim', async () => {
      const first = await h.prisma.order.findFirstOrThrow({
        where: { customer: { email: 'fan@example.com' } },
      });
      const again = await checkout({
        items: [{ slug: 'starter-kit' }],
        email: 'fan@example.com',
      }).expect(200);
      expect(again.body.orderNumber).toBe(first.number);
      expect(
        await h.prisma.order.count({ where: { customer: { email: 'fan@example.com' } } }),
      ).toBe(1);
    });

    it('rejects unknown products and invalid coupons', async () => {
      await checkout({ items: [{ slug: 'empty' }], email: 'a@b.co' }).expect(404);
      const bad = await checkout({
        items: [{ slug: 'content-os' }],
        email: 'a@b.co',
        couponCode: 'NOPE',
      }).expect(422);
      expect(bad.body.message).toContain('isn’t valid');
    });

    it('turns a 100% coupon into a $0 order with the same pipeline', async () => {
      await h.http
        .post('/v1/admin/coupons')
        .set('Cookie', admin)
        .send({
          code: 'free100',
          type: 'PERCENT',
          value: 100,
          usageLimit: 1,
          productIds: [contentOsId],
        })
        .expect(201);
      await h.http
        .post('/v1/admin/coupons')
        .set('Cookie', admin)
        .send({ code: 'FREE100', type: 'PERCENT', value: 50 })
        .expect(422);

      const quote = await h.http
        .post('/v1/checkout/quote')
        .send({ items: [{ slug: 'content-os' }], couponCode: 'free100' })
        .expect(200);
      expect(quote.body).toMatchObject({
        subtotal: 4900,
        discount: 4900,
        total: 0,
        paymentRequired: false,
      });

      const res = await checkout({
        items: [{ slug: 'content-os' }],
        email: 'lucky@example.com',
        couponCode: 'FREE100',
      }).expect(200);
      expect(res.body.kind).toBe('complete');
      const order = await h.prisma.order.findUniqueOrThrow({
        where: { number: res.body.orderNumber },
      });
      expect(order).toMatchObject({
        status: 'COMPLETED',
        paymentStatus: 'NOT_REQUIRED',
        couponCode: 'FREE100',
        discount: 4900,
        total: 0,
      });
      expect(
        (await h.prisma.coupon.findUniqueOrThrow({ where: { code: 'FREE100' } })).usedCount,
      ).toBe(1);

      // Usage limit reached.
      const used = await checkout({
        items: [{ slug: 'content-os' }],
        email: 'late@example.com',
        couponCode: 'FREE100',
      }).expect(422);
      expect(used.body.message).toContain('usage limit');
    });

    it('creates the account with a password when one is given, and signs it in', async () => {
      const res = await checkout({
        items: [{ slug: 'starter-kit' }],
        email: 'newbie@example.com',
        password: 'newbie-pass-1',
      }).expect(200);
      expect(res.body.signedIn).toBe(true);
      const cookie = cookieHeader(setCookies(res), ['sx_cs']);
      const orders = await h.http.get('/v1/account/orders').set('Cookie', cookie).expect(200);
      expect(orders.body).toHaveLength(1);
    });

    it('asks existing account holders to sign in instead of attaching orders to them', async () => {
      await registerCustomer(h, 'member@example.com');
      const res = await checkout({
        items: [{ slug: 'starter-kit' }],
        email: 'member@example.com',
      }).expect(409);
      expect(res.body.code).toBe('ACCOUNT_EXISTS');
    });
  });

  describe('paid checkout', () => {
    let orderId: string;
    let buyer: string;

    it('shows the admin why a card payment could not start', async () => {
      h.payments.failNext = 'Invalid URL: success_url';
      await checkout({ items: [{ slug: 'content-os' }], email: 'nostart@example.com' }).expect(422);
      const order = await h.prisma.order.findFirstOrThrow({
        where: { customer: { email: 'nostart@example.com' } },
      });
      expect(order).toMatchObject({ status: 'CANCELLED', paymentStatus: 'FAILED' });
      const detail = await h.http
        .get(`/v1/admin/orders/${order.id}`)
        .set('Cookie', admin)
        .expect(200);
      expect(detail.body.paymentError).toBe('Invalid URL: success_url');
    });

    it('creates a pending order + payment and sends the buyer to the payment page', async () => {
      buyer = (await registerCustomer(h, 'buyer@example.com', 'Buyer One')).cookie;
      await h.http
        .post('/v1/admin/coupons')
        .set('Cookie', admin)
        .send({ code: 'SAVE10', type: 'FIXED', value: 1000, currency: 'USD' })
        .expect(201);
      const res = await checkout(
        { items: [{ slug: 'content-os' }], couponCode: 'save10', locale: 'bn' },
        buyer,
      ).expect(200);
      expect(res.body).toMatchObject({
        kind: 'redirect',
        url: expect.stringContaining('checkout.stripe.test'),
      });

      const session = h.payments.sessions.at(-1)!;
      expect(session).toMatchObject({
        currency: 'USD',
        customerEmail: 'buyer@example.com',
        lines: [{ name: 'Content OS', amount: 3900 }],
      });
      expect(session.successUrl).toContain('/bn/checkout/success');
      orderId = session.orderId;
      const order = await h.prisma.order.findUniqueOrThrow({
        where: { id: orderId },
        include: { payments: true },
      });
      expect(order).toMatchObject({
        status: 'PENDING',
        paymentStatus: 'PENDING',
        provider: 'STRIPE',
        total: 3900,
      });
      expect(order.payments).toMatchObject([
        { provider: 'STRIPE', status: 'PENDING', amount: 3900, providerRef: `cs_test_${orderId}` },
      ]);
      // Nothing is delivered and no receipt is sent before the payment is verified.
      expect(await h.prisma.delivery.count({ where: { orderId } })).toBe(0);
      const portal = await h.http.get('/v1/account/downloads').set('Cookie', buyer).expect(200);
      expect(portal.body).toEqual([]);
    });

    it('rejects webhooks with a bad signature', async () => {
      await webhook(
        {
          id: 'evt_x',
          type: 'checkout.paid',
          orderId,
          sessionId: 'x',
          paymentRef: 'pi_1',
          amount: 3900,
          currency: 'USD',
        },
        'forged',
      ).expect(400);
    });

    it('does not fulfil when the charged amount differs from the order', async () => {
      await webhook({
        id: 'evt_mismatch',
        type: 'checkout.paid',
        orderId,
        sessionId: `cs_test_${orderId}`,
        paymentRef: 'pi_bad',
        amount: 100,
        currency: 'USD',
      }).expect(200);
      const order = await h.prisma.order.findUniqueOrThrow({ where: { id: orderId } });
      expect(order.status).toBe('PENDING');
    });

    it('marks it paid once (idempotent webhooks), then fulfils and emails', async () => {
      const event = {
        id: 'evt_paid_1',
        type: 'checkout.paid',
        orderId,
        sessionId: `cs_test_${orderId}`,
        paymentRef: 'pi_123',
        amount: 3900,
        currency: 'USD',
      };
      await webhook(event).expect(200);
      await webhook(event).expect(200);

      const order = await h.prisma.order.findUniqueOrThrow({
        where: { id: orderId },
        include: { payments: true, deliveries: true },
      });
      expect(order).toMatchObject({
        status: 'COMPLETED',
        paymentStatus: 'PAID',
        fulfillmentStatus: 'COMPLETED',
      });
      expect(order.paidAt).not.toBeNull();
      expect(order.payments[0]).toMatchObject({ status: 'PAID', providerPaymentId: 'pi_123' });
      expect(order.deliveries).toHaveLength(1);
      expect(
        (await h.prisma.coupon.findUniqueOrThrow({ where: { code: 'SAVE10' } })).usedCount,
      ).toBe(1);

      const receipts = mailsTo(h, 'buyer@example.com').filter((m) =>
        m.subject.includes('Payment received'),
      );
      expect(receipts).toHaveLength(1);
      expect(receipts[0]!.text).toContain('SAVE10');
      expect(
        await h.prisma.emailEvent.count({ where: { orderId, type: 'paymentSuccessful' } }),
      ).toBe(1);
    });

    it('lets the buyer see and download what they own, with fresh signed links', async () => {
      const products = await h.http.get('/v1/account/products').set('Cookie', buyer).expect(200);
      expect(products.body).toMatchObject([
        { name: 'Content OS', version: '1.4.0', deliveries: [{ type: 'R2', status: 'READY' }] },
      ]);
      const downloads = await h.http.get('/v1/account/downloads').set('Cookie', buyer).expect(200);
      expect(downloads.body).toMatchObject([
        { label: 'Content OS guide', filename: 'founder-guide.pdf', productName: 'Content OS' },
      ]);
      const { deliveryId, id } = downloads.body[0];
      const link = await h.http
        .post(`/v1/account/downloads/${deliveryId}/${id}`)
        .set('Cookie', buyer)
        .expect(200);
      expect(link.body.url).toMatch(/^https:\/\/storage\.test\/private\/files\/.+signed=1/);

      const number = (await h.prisma.order.findUniqueOrThrow({ where: { id: orderId } })).number;
      const detail = await h.http
        .get(`/v1/account/orders/${number}`)
        .set('Cookie', buyer)
        .expect(200);
      expect(detail.body).toMatchObject({
        number,
        total: 3900,
        discount: 1000,
        couponCode: 'SAVE10',
      });
      expect(JSON.stringify(detail.body)).not.toContain('lastError');

      const dashboard = await h.http.get('/v1/account/dashboard').set('Cookie', buyer).expect(200);
      expect(dashboard.body).toMatchObject({ downloadCount: 1, actionRequired: 0 });
    });

    it('blocks access to other customers’ orders, downloads and files (IDOR)', async () => {
      const fan = await guestCookie('fan@example.com');
      const theirs = await h.prisma.delivery.findFirstOrThrow({
        where: { customer: { email: 'fan@example.com' } },
      });
      const theirFile = await h.prisma.productFile.findFirstOrThrow({
        where: { productId: theirs.productId },
      });
      const mine = await h.prisma.delivery.findFirstOrThrow({ where: { orderId } });

      await h.http
        .post(`/v1/account/downloads/${theirs.id}/${theirFile.id}`)
        .set('Cookie', buyer)
        .expect(404);
      // A real delivery of mine + a file of another product: still refused.
      const otherFile = await h.prisma.productFile.findFirstOrThrow({
        where: { productId: starterId },
      });
      await h.http
        .post(`/v1/account/downloads/${mine.id}/${otherFile.id}`)
        .set('Cookie', buyer)
        .expect(404);
      const fanOrder = await h.prisma.order.findFirstOrThrow({
        where: { customer: { email: 'fan@example.com' } },
      });
      await h.http.get(`/v1/account/orders/${fanOrder.number}`).set('Cookie', buyer).expect(404);
      await h.http
        .post(`/v1/account/deliveries/${theirs.id}/refresh`)
        .set('Cookie', buyer)
        .expect(404);
      await h.http.get(`/v1/account/orders/${fanOrder.number}`).set('Cookie', fan).expect(200);
      await h.http.get('/v1/account/orders').expect(401);
    });

    it('refuses to sell a product the customer already owns', async () => {
      const res = await checkout({ items: [{ slug: 'content-os' }] }, buyer).expect(409);
      expect(res.body.code).toBe('ALREADY_OWNED');
    });

    it('refunds through the provider, revokes access and tells the buyer once', async () => {
      await h.http.post(`/v1/admin/orders/${orderId}/refund`).set('Cookie', admin).expect(200);
      expect(h.payments.refunds).toEqual(['pi_123']);
      // The provider's own refund webhook arrives afterwards: no second email.
      await webhook({ id: 'evt_refund_1', type: 'charge.refunded', paymentRef: 'pi_123' }).expect(
        200,
      );

      const order = await h.prisma.order.findUniqueOrThrow({
        where: { id: orderId },
        include: { deliveries: true, payments: true },
      });
      expect(order).toMatchObject({ status: 'REFUNDED', paymentStatus: 'REFUNDED' });
      expect(order.deliveries[0]!.status).toBe('REVOKED');
      expect(order.payments[0]!.status).toBe('REFUNDED');
      expect(
        mailsTo(h, 'buyer@example.com').filter((m) => m.subject.includes('refunded')),
      ).toHaveLength(1);

      const downloads = await h.http.get('/v1/account/downloads').set('Cookie', buyer).expect(200);
      expect(downloads.body).toEqual([]);
      await h.http.post(`/v1/admin/orders/${orderId}/refund`).set('Cookie', admin).expect(422);
    });

    it('cancels abandoned checkouts quietly and emails real payment failures', async () => {
      await checkout({ items: [{ slug: 'content-os' }], email: 'late@example.com' }).expect(200);
      const late = h.payments.sessions.at(-1)!.orderId;
      await webhook({
        id: 'evt_exp',
        type: 'checkout.failed',
        orderId: late,
        sessionId: `cs_test_${late}`,
        reason: 'expired',
      }).expect(200);
      expect(await h.prisma.order.findUniqueOrThrow({ where: { id: late } })).toMatchObject({
        status: 'CANCELLED',
        paymentStatus: 'FAILED',
      });
      expect(
        mailsTo(h, 'late@example.com').some((m) => m.subject.includes('didn’t go through')),
      ).toBe(false);

      await checkout({ items: [{ slug: 'content-os' }], email: 'declined@example.com' }).expect(
        200,
      );
      const declined = h.payments.sessions.at(-1)!.orderId;
      await webhook({
        id: 'evt_fail',
        type: 'checkout.failed',
        orderId: declined,
        sessionId: `cs_test_${declined}`,
        reason: 'failed',
      }).expect(200);
      const mail = lastMailTo(h, 'declined@example.com');
      expect(mail?.text).toContain('/checkout?items=content-os');
    });
  });

  describe('payment settings', () => {
    const settings = () => h.http.get('/v1/admin/settings/payments').set('Cookie', admin);
    const update = (body: Record<string, unknown>) =>
      h.http.put('/v1/admin/settings/payments').set('Cookie', admin).send(body);

    it('keeps provider keys encrypted and only ever returns a hint', async () => {
      const res = await update({
        stripe: { secretKey: 'sk_test_51Abcdefgh4242', webhookSecret: 'whsec_abcdef123456' },
        paypal: { clientId: 'AbCdEfGhIjKlMnOp', clientSecret: 'EFGHsecretpaypal9876' },
      }).expect(200);
      expect(res.body.stripe).toMatchObject({
        source: 'admin',
        mode: 'test',
        secretKeyHint: 'sk_test_…4242',
        webhookSecretSet: true,
      });
      expect(res.body.paypal).toMatchObject({
        source: 'admin',
        mode: 'sandbox',
        clientId: 'AbCdEfGhIjKlMnOp',
        clientSecretHint: '…9876',
      });
      const all = JSON.stringify((await settings().expect(200)).body);
      expect(all).not.toMatch(/sk_test_51Abcdefgh4242|whsec_abcdef123456|EFGHsecretpaypal9876/);
      const stored = JSON.stringify(await h.prisma.setting.findMany());
      expect(stored).not.toMatch(/sk_test_51Abcdefgh4242|whsec_abcdef123456|EFGHsecretpaypal9876/);

      await update({ stripe: { secretKey: null, webhookSecret: null } }).expect(200);
      expect((await settings()).body.stripe).toMatchObject({ source: null, secretKeyHint: null });
    });

    it('validates keys and is for super admins only', async () => {
      await update({ stripe: { secretKey: 'pk_test_publishable' } }).expect(400);
      await update({
        manual: {
          windowHours: 48,
          methods: [
            { ...bkash, id: 'dup' },
            { ...bank, id: 'dup' },
          ],
        },
      }).expect(400);
      await createAdmin(h.prisma, 'EDITOR', 'payments-editor@shimanto.test');
      const editor = cookieHeader(await loginCookies(h, 'payments-editor@shimanto.test'));
      await h.http
        .put('/v1/admin/settings/payments')
        .set('Cookie', editor)
        .send({ stripe: { enabled: false } })
        .expect(403);
    });
  });

  describe('manual payment', () => {
    let buyer: string;
    let orderId: string;
    let orderNumber: number;
    const quote = () =>
      h.http
        .post('/v1/checkout/quote')
        .send({ items: [{ slug: 'content-os' }] })
        .expect(200);
    const submit = (number: number, cookie: string) =>
      h.http.post(`/v1/account/orders/${number}/manual-payment`).set('Cookie', cookie);

    it('offers enabled methods for the cart’s currency, after card and PayPal', async () => {
      await h.http
        .put('/v1/admin/settings/payments')
        .set('Cookie', admin)
        .send({
          manual: {
            windowHours: 48,
            methods: [bkash, bank, { ...bank, id: 'old-bank', name: 'Old bank', enabled: false }],
          },
        })
        .expect(200);
      const res = await quote();
      // bKash is BDT-only and PayPal has no keys yet; this cart is in USD.
      expect(res.body.paymentOptions.map((o: { id: string }) => o.id)).toEqual([
        'stripe',
        'manual:bank',
      ]);
      expect(res.body.paymentOptions[1].manual).toMatchObject({
        name: 'Bank transfer',
        fields: bank.fields,
        referenceLabel: 'Transfer reference',
        proof: 'OPTIONAL',
      });
      expect(res.body.paymentWindowHours).toBe(48);
    });

    it('reserves the order, sets a deadline and emails how to pay', async () => {
      buyer = (await registerCustomer(h, 'manual@example.com', 'Manual Buyer')).cookie;
      await checkout(
        { items: [{ slug: 'content-os' }], paymentOption: 'manual:bkash' },
        buyer,
      ).expect(422);
      const res = await checkout(
        { items: [{ slug: 'content-os' }], paymentOption: 'manual:bank' },
        buyer,
      ).expect(200);
      expect(res.body).toMatchObject({ kind: 'manual', signedIn: true });
      orderNumber = res.body.orderNumber;

      const order = await h.prisma.order.findFirstOrThrow({
        where: { number: orderNumber },
        include: { payments: true, deliveries: true },
      });
      orderId = order.id;
      expect(order).toMatchObject({ status: 'PENDING', provider: 'MANUAL', total: 4900 });
      const hours = (order.paymentDueAt!.getTime() - order.createdAt.getTime()) / 3_600_000;
      expect(Math.round(hours)).toBe(48);
      expect(order.payments).toMatchObject([
        { provider: 'MANUAL', status: 'PENDING', method: 'bank' },
      ]);
      expect(order.deliveries).toHaveLength(0);
      const mail = lastMailTo(h, 'manual@example.com');
      expect(mail?.subject).toBe(`How to pay for order #${orderNumber} (Bank transfer)`);
      expect(mail?.text).toContain('1234567890');
      expect(mail?.text).toContain('within 48 hours');
    });

    it('keeps the method as it was at order time', async () => {
      await h.http
        .put('/v1/admin/settings/payments')
        .set('Cookie', admin)
        .send({
          manual: {
            windowHours: 48,
            methods: [bkash, { ...bank, fields: [{ label: 'Account', value: '999' }] }],
          },
        })
        .expect(200);
      const view = await h.http
        .get(`/v1/account/orders/${orderNumber}`)
        .set('Cookie', buyer)
        .expect(200);
      expect(view.body.manualPayment).toMatchObject({
        state: 'AWAITING',
        method: { id: 'bank', fields: bank.fields },
        reference: null,
      });
      expect(view.body.manualPayment.dueAt).toBeTruthy();
    });

    it('refuses made-up bKash details and stores real ones cleaned', async () => {
      const kit = await product({
        slug: 'bd-kit',
        name: 'BD Kit',
        price: 160000,
        currency: 'BDT',
        deliverManual: true,
        manualNote: 'Sent by hand.',
      }).expect(201);
      await publish(kit.body.id).expect(200);
      const res = await checkout(
        { items: [{ slug: 'bd-kit' }], paymentOption: 'manual:bkash' },
        buyer,
      ).expect(200);
      const n = res.body.orderNumber;

      const junk = await submit(n, buyer)
        .send({ reference: 'asdf', senderAccount: '12345' })
        .expect(422);
      expect(junk.body.message).toContain('8 to 12');
      const ours = await submit(n, buyer)
        .send({ reference: 'BHK4A7XYZ1', senderAccount: '01700000000' })
        .expect(422);
      expect(ours.body.message).toContain('our bKash number');

      const sent = await submit(n, buyer)
        .send({ reference: ' bhk4 a7xyz1 ', senderAccount: '+880 1712-345678' })
        .expect(200);
      expect(sent.body.manualPayment).toMatchObject({
        state: 'SUBMITTED',
        reference: 'BHK4A7XYZ1',
        senderAccount: '01712345678',
      });
      // Out of the way of the counts the next tests check.
      const placed = await h.prisma.order.findFirstOrThrow({ where: { number: n } });
      await h.http.post(`/v1/admin/orders/${placed.id}/cancel`).set('Cookie', admin).expect(200);
    });

    it('takes the reference, sender and a screenshot, only on the buyer’s own order', async () => {
      const other = (await registerCustomer(h, 'other-manual@example.com')).cookie;
      await submit(orderNumber, other).send({ reference: 'TRX123456' }).expect(404);
      // The bank method asks which account the money came from.
      await submit(orderNumber, buyer).send({ reference: 'TRX123456' }).expect(422);
      await submit(orderNumber, buyer)
        .field('reference', 'TRX123456')
        .field('senderAccount', 'City Bank 0011')
        .attach('proof', Buffer.from('not an image'), 'proof.png')
        .expect(422);
      const png = await sharp({
        create: { width: 20, height: 20, channels: 3, background: '#ffffff' },
      })
        .png()
        .toBuffer();
      const sent = await submit(orderNumber, buyer)
        .field('reference', 'TRX123456')
        .field('senderAccount', 'City Bank 0011')
        .attach('proof', png, 'receipt.png')
        .expect(200);
      expect(sent.body.manualPayment).toMatchObject({
        state: 'SUBMITTED',
        reference: 'TRX123456',
        senderAccount: 'City Bank 0011',
        proof: { filename: 'receipt.png' },
      });
      expect(sent.body.paymentStatus).toBe('PENDING');
      expect(lastMailTo(h, 'owner@shimanto.test')?.subject).toContain(
        'Verify Bank transfer payment',
      );

      const dash = await h.http.get('/v1/admin/dashboard').set('Cookie', admin).expect(200);
      expect(dash.body.paymentsToVerify).toBe(1);
      const list = await h.http
        .get('/v1/admin/orders?toVerify=true')
        .set('Cookie', admin)
        .expect(200);
      expect(list.body.items.map((o: { number: number }) => o.number)).toEqual([orderNumber]);
    });

    it('lets an admin reject the proof; the buyer is told why and can send it again', async () => {
      await h.http
        .post(`/v1/admin/orders/${orderId}/payment/reject`)
        .set('Cookie', admin)
        .send({ reason: 'No transfer with this reference arrived' })
        .expect(200);
      const view = await h.http
        .get(`/v1/account/orders/${orderNumber}`)
        .set('Cookie', buyer)
        .expect(200);
      expect(view.body.manualPayment).toMatchObject({
        state: 'REJECTED',
        rejectedReason: 'No transfer with this reference arrived',
      });
      expect(lastMailTo(h, 'manual@example.com')?.text).toContain(
        'No transfer with this reference arrived',
      );
      await submit(orderNumber, buyer)
        .send({ reference: 'TRX654321', senderAccount: 'City Bank 0011' })
        .expect(200);
    });

    it('shows the admin the proof and flags a reference used on another order', async () => {
      const second = (await registerCustomer(h, 'copycat@example.com')).cookie;
      const res = await checkout(
        { items: [{ slug: 'content-os' }], paymentOption: 'manual:bank' },
        second,
      ).expect(200);
      await submit(res.body.orderNumber, second)
        .send({ reference: 'TRX654321', senderAccount: 'x' })
        .expect(200);
      const detail = await h.http
        .get(`/v1/admin/orders/${orderId}`)
        .set('Cookie', admin)
        .expect(200);
      const payment = detail.body.payments[0];
      expect(payment.manual).toMatchObject({
        state: 'SUBMITTED',
        reference: 'TRX654321',
        proof: { filename: 'receipt.png', mimeType: 'image/png' },
        duplicateOrders: [res.body.orderNumber],
      });
      const link = await h.http
        .post(`/v1/admin/orders/${orderId}/payments/${payment.id}/proof`)
        .set('Cookie', admin)
        .expect(200);
      expect(link.body.url).toContain('signed=1');
      // Clean up: the copycat order is cancelled.
      const copy = await h.prisma.order.findFirstOrThrow({
        where: { number: res.body.orderNumber },
      });
      await h.http.post(`/v1/admin/orders/${copy.id}/cancel`).set('Cookie', admin).expect(200);
    });

    it('delivers once an admin confirms the payment, and only once', async () => {
      const res = await h.http
        .post(`/v1/admin/orders/${orderId}/payment/confirm`)
        .set('Cookie', admin)
        .expect(200);
      expect(res.body).toMatchObject({ paymentStatus: 'PAID' });
      expect(res.body.payments[0]).toMatchObject({
        provider: 'MANUAL',
        status: 'PAID',
        manual: { state: 'CONFIRMED', reference: 'TRX654321' },
      });
      const order = await h.prisma.order.findUniqueOrThrow({
        where: { id: orderId },
        include: { deliveries: true },
      });
      expect(order.deliveries).toHaveLength(1);
      expect(
        mailsTo(h, 'manual@example.com').filter((m) => m.subject.includes('Payment received')),
      ).toHaveLength(1);
      await h.http
        .post(`/v1/admin/orders/${orderId}/payment/confirm`)
        .set('Cookie', admin)
        .expect(422);
      await submit(orderNumber, buyer)
        .send({ reference: 'TRX999', senderAccount: 'x' })
        .expect(422);
    });

    it('records a refund of a manual payment and revokes access', async () => {
      await h.http.post(`/v1/admin/orders/${orderId}/refund`).set('Cookie', admin).expect(200);
      const order = await h.prisma.order.findUniqueOrThrow({ where: { id: orderId } });
      expect(order).toMatchObject({ status: 'REFUNDED', paymentStatus: 'REFUNDED' });
    });

    it('reminds halfway to the deadline, then cancels unpaid orders', async () => {
      const late = (await registerCustomer(h, 'manual-late@example.com')).cookie;
      const res = await checkout(
        { items: [{ slug: 'content-os' }], paymentOption: 'manual:bank' },
        late,
      ).expect(200);
      const order = await h.prisma.order.findFirstOrThrow({
        where: { number: res.body.orderNumber },
      });
      const sweeper = h.app.get(ManualPaymentsService);
      const hour = 3_600_000;
      await sweeper.sweep(new Date(order.createdAt.getTime() + 10 * hour));
      expect(
        mailsTo(h, 'manual-late@example.com').some((m) => m.subject.includes('Reminder')),
      ).toBe(false);
      await sweeper.sweep(new Date(order.createdAt.getTime() + 25 * hour));
      await sweeper.sweep(new Date(order.createdAt.getTime() + 26 * hour));
      expect(
        mailsTo(h, 'manual-late@example.com').filter((m) => m.subject.includes('Reminder')),
      ).toHaveLength(1);
      await sweeper.sweep(new Date(order.createdAt.getTime() + 49 * hour));
      const cancelled = await h.prisma.order.findUniqueOrThrow({ where: { id: order.id } });
      expect(cancelled).toMatchObject({ status: 'CANCELLED', paymentStatus: 'FAILED' });
      const cancelMail = lastMailTo(h, 'manual-late@example.com');
      expect(cancelMail?.text).toContain('in time');
      expect(cancelMail?.text).toContain('Order again:');
      expect(cancelMail?.text).toContain('/products/content-os');

      // The person behind the unpaid order is kept as a lead, once.
      await sweeper.sweep(new Date(order.createdAt.getTime() + 50 * hour));
      const leads = await h.prisma.lead.findMany({
        where: { email: 'manual-late@example.com', intent: 'UNPAID_ORDER' },
      });
      expect(leads).toHaveLength(1);
      expect(leads[0]).toMatchObject({ status: 'NEW' });
      expect(leads[0]!.message).toContain(`Order #${order.number}`);
      expect(
        (await h.prisma.order.findUniqueOrThrow({ where: { id: order.id } })).leadSavedAt,
      ).not.toBeNull();
    });

    it('never cancels an order whose proof is waiting for review', async () => {
      const slow = (await registerCustomer(h, 'manual-slow@example.com')).cookie;
      const res = await checkout(
        {
          items: [{ slug: 'content-os' }],
          paymentOption: 'manual:bank',
          manualProof: { reference: 'TRX-AT-CHECKOUT', senderAccount: 'Bank 1' },
        },
        slow,
      ).expect(200);
      const order = await h.prisma.order.findFirstOrThrow({
        where: { number: res.body.orderNumber },
        include: { payments: true },
      });
      expect(order.payments[0]).toMatchObject({ reference: 'TRX-AT-CHECKOUT' });
      await h.app.get(ManualPaymentsService).sweep(new Date(Date.now() + 100 * 3_600_000));
      expect((await h.prisma.order.findUniqueOrThrow({ where: { id: order.id } })).status).toBe(
        'PENDING',
      );
      await h.http.post(`/v1/admin/orders/${order.id}/cancel`).set('Cookie', admin).expect(200);
    });

    it('is refused once the method is turned off', async () => {
      await h.http
        .put('/v1/admin/settings/payments')
        .set('Cookie', admin)
        .send({ manual: { windowHours: 48, methods: [{ ...bank, enabled: false }] } })
        .expect(200);
      await checkout(
        { items: [{ slug: 'content-os' }], paymentOption: 'manual:bank' },
        (await registerCustomer(h, 'manual-off@example.com')).cookie,
      ).expect(422);
    });
  });

  describe('PayPal', () => {
    const paypalBuyer = 'paypal@example.com';
    let buyer: string;
    let orderId: string;

    it('is offered once its keys are set, for currencies PayPal takes', async () => {
      h.paypal.on = true;
      const res = await h.http
        .post('/v1/checkout/quote')
        .send({ items: [{ slug: 'content-os' }] })
        .expect(200);
      expect(res.body.paymentOptions.map((o: { id: string }) => o.id)).toEqual([
        'stripe',
        'paypal',
      ]);
    });

    it('sends the buyer to PayPal, then captures on return and confirms once', async () => {
      buyer = (await registerCustomer(h, paypalBuyer)).cookie;
      const res = await checkout(
        { items: [{ slug: 'content-os' }], paymentOption: 'paypal' },
        buyer,
      ).expect(200);
      expect(res.body).toMatchObject({
        kind: 'redirect',
        url: expect.stringContaining('paypal.test'),
      });
      const order = await h.prisma.order.findFirstOrThrow({
        where: { number: res.body.orderNumber },
        include: { payments: true },
      });
      orderId = order.id;
      const token = `PAYPAL-${orderId}`;
      expect(order).toMatchObject({ provider: 'PAYPAL', status: 'PENDING' });
      expect(order.payments).toMatchObject([{ provider: 'PAYPAL', providerRef: token }]);
      expect(h.paypal.orders.get(token)?.successUrl).toContain('/v1/checkout/paypal/return');

      const back = await h.http.get(`/v1/checkout/paypal/return?token=${token}&PayerID=X`);
      expect(back.status).toBe(303);
      expect(back.headers.location).toContain(
        `/checkout/success?order=${res.body.orderNumber}&session=${token}`,
      );
      // The capture webhook arrives as well: nothing happens twice.
      await h.http
        .post('/v1/webhooks/paypal')
        .set('paypal-transmission-sig', 'valid')
        .set('content-type', 'application/json')
        .send({
          id: 'WH-capture-1',
          type: 'checkout.paid',
          orderId,
          sessionId: token,
          paymentRef: `CAPTURE-${token}`,
          amount: 4900,
          currency: 'USD',
        })
        .expect(200);

      const paid = await h.prisma.order.findUniqueOrThrow({
        where: { id: orderId },
        include: { payments: true, deliveries: true },
      });
      expect(paid).toMatchObject({ paymentStatus: 'PAID' });
      expect(paid.payments).toMatchObject([
        { status: 'PAID', providerPaymentId: `CAPTURE-${token}` },
      ]);
      expect(paid.deliveries).toHaveLength(1);
      expect(
        mailsTo(h, paypalBuyer).filter((m) => m.subject.includes('Payment received')),
      ).toHaveLength(1);
      const confirmation = await h.http
        .get(`/v1/checkout/confirmation?session=${token}`)
        .expect(200);
      expect(confirmation.body.status).toBe('confirmed');
    });

    it('rejects unverified webhooks', async () => {
      await h.http
        .post('/v1/webhooks/paypal')
        .set('paypal-transmission-sig', 'forged')
        .send({ id: 'WH-x', type: 'charge.refunded', paymentRef: 'x' })
        .expect(400);
    });

    it('refunds through PayPal', async () => {
      await h.http.post(`/v1/admin/orders/${orderId}/refund`).set('Cookie', admin).expect(200);
      expect(h.paypal.refunds).toEqual([`CAPTURE-PAYPAL-${orderId}`]);
    });

    it('cancels the order quietly when the buyer cancels on PayPal', async () => {
      const res = await checkout(
        { items: [{ slug: 'content-os' }], paymentOption: 'paypal' },
        (await registerCustomer(h, 'paypal-cancel@example.com')).cookie,
      ).expect(200);
      const order = await h.prisma.order.findFirstOrThrow({
        where: { number: res.body.orderNumber },
      });
      const back = await h.http.get(`/v1/checkout/paypal/cancel?token=PAYPAL-${order.id}`);
      expect(back.status).toBe(303);
      expect(back.headers.location).toContain('/checkout?items=content-os&cancelled=1');
      expect((await h.prisma.order.findUniqueOrThrow({ where: { id: order.id } })).status).toBe(
        'CANCELLED',
      );
    });

    it('does not fulfil when PayPal captured a different amount', async () => {
      const res = await checkout(
        { items: [{ slug: 'content-os' }], paymentOption: 'paypal' },
        (await registerCustomer(h, 'paypal-short@example.com')).cookie,
      ).expect(200);
      const order = await h.prisma.order.findFirstOrThrow({
        where: { number: res.body.orderNumber },
      });
      const token = `PAYPAL-${order.id}`;
      h.paypal.captures.set(token, { amount: 100 });
      await h.http.get(`/v1/checkout/paypal/return?token=${token}`).expect(303);
      const after = await h.prisma.order.findUniqueOrThrow({
        where: { id: order.id },
        include: { payments: true },
      });
      expect(after.paymentStatus).toBe('PENDING');
      expect(after.payments[0]?.failureReason).toContain('expected 4900');
      await h.http.post(`/v1/admin/orders/${order.id}/cancel`).set('Cookie', admin).expect(200);
    });

    it('cancels card / PayPal checkouts abandoned for hours', async () => {
      const res = await checkout(
        { items: [{ slug: 'content-os' }], paymentOption: 'stripe' },
        (await registerCustomer(h, 'abandoned@example.com')).cookie,
      ).expect(200);
      const order = await h.prisma.order.findFirstOrThrow({
        where: { number: res.body.orderNumber },
      });
      await h.app.get(ManualPaymentsService).sweep(new Date(Date.now() + 4 * 3_600_000));
      expect((await h.prisma.order.findUniqueOrThrow({ where: { id: order.id } })).status).toBe(
        'CANCELLED',
      );
      expect(h.payments.cancelled).toContain(`cs_test_${order.id}`);
    });
  });

  describe('admin orders', () => {
    it('cancels many orders at once and says which ones it couldn’t', async () => {
      const open = await checkout({
        items: [{ slug: 'content-os' }],
        email: 'bulk@example.com',
      }).expect(200);
      expect(open.body).toMatchObject({ kind: 'redirect' });
      const pending = await h.prisma.order.findFirstOrThrow({
        where: { number: open.body.orderNumber },
      });
      const cancelled = await h.prisma.order.findFirstOrThrow({ where: { status: 'CANCELLED' } });
      const res = await h.http
        .post('/v1/admin/orders/bulk')
        .set('Cookie', admin)
        .send({ action: 'cancel', ids: [pending.id, cancelled.id, 'no-such-order'] })
        .expect(200);
      expect(res.body.done).toEqual([{ id: pending.id, number: pending.number }]);
      expect(res.body.failed).toEqual([
        { id: cancelled.id, number: cancelled.number, reason: 'This order is already cancelled' },
        { id: 'no-such-order', number: null, reason: 'Order not found' },
      ]);
      expect(await h.prisma.order.findUniqueOrThrow({ where: { id: pending.id } })).toMatchObject({
        status: 'CANCELLED',
        paymentStatus: 'FAILED',
      });
      await h.http
        .post('/v1/admin/orders/bulk')
        .set('Cookie', admin)
        .send({ action: 'delete', ids: [pending.id] })
        .expect(400);
    });

    it('creates a gift order through the same pipeline', async () => {
      const res = await h.http
        .post('/v1/admin/orders')
        .set('Cookie', admin)
        .send({
          customerEmail: 'gift@example.com',
          customerName: 'Gift',
          items: [{ productId: contentOsId, unitPrice: 0 }],
          note: 'Podcast guest',
        })
        .expect(201);
      expect(res.body).toMatchObject({
        source: 'ADMIN',
        provider: 'FREE',
        status: 'COMPLETED',
        paymentStatus: 'NOT_REQUIRED',
        total: 0,
        note: 'Podcast guest',
        createdBy: { email: 'admin@shimanto.test' },
        deliveries: [{ type: 'R2', status: 'READY' }],
      });
      expect(res.body.emails.map((e: { type: string }) => e.type)).toEqual(
        expect.arrayContaining(['orderConfirmation', 'downloadAvailable']),
      );
      const audit = await h.prisma.auditLog.findFirst({
        where: { action: 'order.create', entityId: res.body.id },
      });
      expect(audit).not.toBeNull();
    });

    it('requires paid orders to be marked as paid outside the store', async () => {
      await h.http
        .post('/v1/admin/orders')
        .set('Cookie', admin)
        .send({ customerEmail: 'offline@example.com', items: [{ productId: contentOsId }] })
        .expect(422);
      const res = await h.http
        .post('/v1/admin/orders')
        .set('Cookie', admin)
        .send({
          customerEmail: 'offline@example.com',
          items: [{ productId: contentOsId }],
          paidExternally: true,
          notifyCustomer: false,
        })
        .expect(201);
      expect(res.body).toMatchObject({ provider: 'MANUAL', paymentStatus: 'PAID', total: 4900 });
      expect(res.body.payments).toMatchObject([
        { provider: 'MANUAL', status: 'PAID', amount: 4900 },
      ]);
      expect(res.body.emails.map((e: { type: string }) => e.type)).not.toContain(
        'orderConfirmation',
      );
    });

    it('cancels an order and removes access', async () => {
      const gift = await h.prisma.order.findFirstOrThrow({
        where: { customer: { email: 'gift@example.com' } },
      });
      const res = await h.http
        .post(`/v1/admin/orders/${gift.id}/cancel`)
        .set('Cookie', admin)
        .expect(200);
      expect(res.body.status).toBe('CANCELLED');
      expect(res.body.deliveries[0].status).toBe('REVOKED');
      await h.http.post(`/v1/admin/orders/${gift.id}/cancel`).set('Cookie', admin).expect(422);
    });

    it('lists, filters and exports orders; lists customers with per-currency totals', async () => {
      const refunded = await h.http
        .get('/v1/admin/orders?status=REFUNDED')
        .set('Cookie', admin)
        .expect(200);
      // The Stripe, manual-payment and PayPal refunds.
      expect(refunded.body.items).toHaveLength(3);
      const admins = await h.http
        .get('/v1/admin/orders?source=ADMIN')
        .set('Cookie', admin)
        .expect(200);
      expect(admins.body.items).toHaveLength(2);
      const byEmail = await h.http.get('/v1/admin/orders?q=fan@').set('Cookie', admin).expect(200);
      expect(byEmail.body.items[0].customer.email).toBe('fan@example.com');

      const customers = await h.http
        .get('/v1/admin/customers?q=offline')
        .set('Cookie', admin)
        .expect(200);
      expect(customers.body.items[0]).toMatchObject({
        email: 'offline@example.com',
        orders: 1,
        totals: { USD: 4900 },
      });
      const detail = await h.http
        .get(`/v1/admin/customers/${customers.body.items[0].id}`)
        .set('Cookie', admin)
        .expect(200);
      expect(detail.body.orderList).toHaveLength(1);

      const csv = await h.http.get('/v1/admin/orders/export.csv').set('Cookie', admin).expect(200);
      expect(csv.text.split('\r\n')[0]).toContain('paymentStatus');
      expect(csv.text.split('\r\n').length).toBeGreaterThan(5);
    });

    it('shows a dashboard summary', async () => {
      const res = await h.http.get('/v1/admin/dashboard').set('Cookie', admin).expect(200);
      expect(res.body.revenue).toEqual({ USD: 4900 });
      expect(res.body.products).toEqual({ published: 4, total: 5 });
      expect(res.body.recentOrders.length).toBeGreaterThan(0);
    });

    it('disabling a customer signs them out everywhere', async () => {
      const { cookie, me } = await registerCustomer(h, 'toblock@example.com');
      await h.http
        .patch(`/v1/admin/customers/${me.id}`)
        .set('Cookie', admin)
        .send({ status: 'DISABLED' })
        .expect(200);
      await h.http.get('/v1/account/me').set('Cookie', cookie).expect(401);
    });
  });

  describe('emails and settings', () => {
    it('records every email once, keyed by its business event', async () => {
      const keys = await h.prisma.emailEvent.groupBy({ by: ['idempotencyKey'], _count: true });
      expect(keys.every((k) => k._count === 1)).toBe(true);
      const log = await h.http
        .get('/v1/admin/emails?q=buyer@example.com')
        .set('Cookie', admin)
        .expect(200);
      expect(log.body.items.length).toBeGreaterThan(0);
      expect(log.body.items.every((e: { status: string }) => e.status === 'SENT')).toBe(true);
    });

    it('reports integrations without exposing any secret', async () => {
      const res = await h.http.get('/v1/admin/settings').set('Cookie', admin).expect(200);
      expect(res.body.general).toEqual({
        storeName: 'Shimanto',
        supportEmail: null,
        defaultCurrency: 'USD',
      });
      expect(res.body.integrations.email.provider).toBe('log');
      expect(JSON.stringify(res.body)).not.toMatch(/secret|sk_|whsec_|PRIVATE KEY|test-access/i);
    });

    it('connects Cloudflare R2 from the admin, testing it before saving', async () => {
      const r2 = {
        provider: 'r2',
        accountId: '0123456789abcdef0123456789abcdef',
        bucket: 'wrong-bucket',
        publicUrl: 'https://media.example.com/',
        accessKeyId: 'r2-access-key-id',
        secretAccessKey: 'r2-secret-access-key-123',
      };
      await h.http
        .put('/v1/admin/settings/storage')
        .set('Cookie', admin)
        .send({ ...r2, accountId: 'nope' })
        .expect(400);
      const refused = await h.http
        .put('/v1/admin/settings/storage')
        .set('Cookie', admin)
        .send(r2)
        .expect(422);
      expect(refused.body.message).toContain('Could not reach bucket');
      const test = await h.http
        .post('/v1/admin/settings/storage/test')
        .set('Cookie', admin)
        .send({ ...r2, bucket: 'r2-bucket' })
        .expect(200);
      expect(test.body.ok).toBe(true);

      const saved = await h.http
        .put('/v1/admin/settings/storage')
        .set('Cookie', admin)
        .send({ ...r2, bucket: 'r2-bucket' })
        .expect(200);
      expect(saved.body.saved).toMatchObject({
        provider: 'r2',
        bucket: 'r2-bucket',
        publicUrl: 'https://media.example.com',
        accessKeyId: 'r2-access-key-id',
        secretKeyHint: '…-123',
      });
      expect(JSON.stringify(saved.body)).not.toContain('r2-secret-access-key-123');
      const row = await h.prisma.setting.findUniqueOrThrow({ where: { key: 'storage' } });
      expect(JSON.stringify(row.value)).not.toContain('r2-secret-access-key-123');

      // The secret can be left out to keep the saved one.
      const { secretAccessKey: _, ...withoutSecret } = r2;
      await h.http
        .put('/v1/admin/settings/storage')
        .set('Cookie', admin)
        .send({ ...withoutSecret, bucket: 'r2-bucket', publicUrl: 'https://cdn.example.com' })
        .expect(200);

      const cleared = await h.http
        .delete('/v1/admin/settings/storage')
        .set('Cookie', admin)
        .expect(200);
      expect(cleared.body.saved).toBeNull();
    });

    it('lets super admins change store settings and send a test email', async () => {
      const res = await h.http
        .put('/v1/admin/settings/general')
        .set('Cookie', admin)
        .send({
          storeName: 'Shimanto Store',
          supportEmail: 'help@shimanto.test',
          defaultCurrency: 'USD',
        })
        .expect(200);
      expect(res.body.general.storeName).toBe('Shimanto Store');
      await h.http
        .post('/v1/admin/settings/test-email')
        .set('Cookie', admin)
        .send({ to: 'me@shimanto.test' })
        .expect(200);
      expect(lastMailTo(h, 'me@shimanto.test')?.text).toContain('Shimanto Store');

      await createAdmin(h.prisma, 'EDITOR', 'editor@shimanto.test');
      const editor = cookieHeader(await loginCookies(h, 'editor@shimanto.test'));
      await h.http.get('/v1/admin/settings').set('Cookie', editor).expect(200);
      await h.http
        .put('/v1/admin/settings/general')
        .set('Cookie', editor)
        .send({ storeName: 'Hacked', supportEmail: null, defaultCurrency: 'USD' })
        .expect(403);
    });
  });
});
