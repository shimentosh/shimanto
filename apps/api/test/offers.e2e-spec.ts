import {
  type Harness,
  cookieHeader,
  createAdmin,
  createHarness,
  loginCookies,
  resetDb,
} from './harness.js';

const revalidations = (h: Harness) =>
  h.jobs.history
    .filter((j) => j.name === 'web.revalidate')
    .map((j) => (j.data as { tags: string[] }).tags);

const quote = (h: Harness, body: object) =>
  h.http.post('/v1/checkout/quote').send(body).expect(200);

describe('Automatic offers (e2e)', () => {
  let h: Harness;
  let admin: string;
  let couponId: string;

  beforeAll(async () => {
    h = await createHarness();
    await resetDb(h.prisma);
    await createAdmin(h.prisma);
    admin = cookieHeader(await loginCookies(h));
    await h.prisma.product.create({
      data: { slug: 'kit', name: 'Kit', price: 4900, status: 'PUBLISHED' },
    });
    await h.prisma.product.create({
      data: { slug: 'other', name: 'Other', price: 2000, status: 'PUBLISHED' },
    });
  });
  afterAll(() => h.close());

  it('ignores a normal coupon until it is set to apply itself', async () => {
    const kit = await h.prisma.product.findUniqueOrThrow({ where: { slug: 'kit' } });
    const res = await h.http
      .post('/v1/admin/coupons')
      .set('Cookie', admin)
      .send({
        code: 'EARLY',
        type: 'FIXED',
        value: 1000,
        currency: 'USD',
        description: 'Early-bird',
        usageLimit: 2,
        productIds: [kit.id],
      })
      .expect(201);
    couponId = res.body.id;
    expect(res.body.autoApply).toBe(false);

    const q = await quote(h, { items: [{ slug: 'kit' }] });
    expect(q.body).toMatchObject({ total: 4900, coupon: null });
    const product = await h.http.get('/v1/products/kit').expect(200);
    expect(product.body.offer).toBeNull();
  });

  it('applies an automatic offer without a code and shows it on the product', async () => {
    const before = revalidations(h).length;
    await h.http
      .patch(`/v1/admin/coupons/${couponId}`)
      .set('Cookie', admin)
      .send({ autoApply: true })
      .expect(200);
    // Product pages show offers, so they're refreshed when one changes.
    expect(revalidations(h).slice(before)).toContainEqual(['products']);

    const q = await quote(h, { items: [{ slug: 'kit' }] });
    expect(q.body).toMatchObject({ total: 3900, discount: 1000, coupon: { code: 'EARLY' } });

    const product = await h.http.get('/v1/products/kit').expect(200);
    expect(product.body.offer).toEqual({
      price: 3900,
      limit: 2,
      remaining: 2,
      endsAt: null,
      label: 'Early-bird',
    });
    // Only the products it's for.
    const other = await h.http.get('/v1/products/other').expect(200);
    expect(other.body.offer).toBeNull();
    const q2 = await quote(h, { items: [{ slug: 'other' }] });
    expect(q2.body).toMatchObject({ total: 2000, coupon: null });
  });

  it('lets a typed code win over the automatic offer', async () => {
    await h.prisma.coupon.create({ data: { code: 'HALF', type: 'PERCENT', value: 50 } });
    const q = await quote(h, { items: [{ slug: 'kit' }], couponCode: 'HALF' });
    expect(q.body).toMatchObject({ total: 2450, coupon: { code: 'HALF' } });
  });

  it('counts down, then ends by itself at its usage limit', async () => {
    await h.prisma.coupon.update({ where: { id: couponId }, data: { usedCount: 1 } });
    const one = await h.http.get('/v1/products/kit').expect(200);
    expect(one.body.offer).toMatchObject({ remaining: 1 });

    await h.prisma.coupon.update({ where: { id: couponId }, data: { usedCount: 2 } });
    const done = await h.http.get('/v1/products/kit').expect(200);
    expect(done.body.offer).toBeNull();
    const q = await quote(h, { items: [{ slug: 'kit' }] });
    expect(q.body).toMatchObject({ total: 4900, coupon: null, couponError: null });
  });
});
