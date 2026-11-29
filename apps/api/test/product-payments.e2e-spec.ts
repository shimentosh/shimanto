import {
  type Harness,
  cookieHeader,
  createAdmin,
  createHarness,
  loginCookies,
  resetDb,
} from './harness.js';

const optionIds = async (h: Harness, slugs: string[]) => {
  const res = await h.http
    .post('/v1/checkout/quote')
    .send({ items: slugs.map((slug) => ({ slug })) })
    .expect(200);
  return (res.body.paymentOptions as Array<{ id: string }>).map((o) => o.id);
};

describe('Per-product payment methods and the repository picker (e2e)', () => {
  let h: Harness;
  let admin: string;
  let every: string[];

  beforeAll(async () => {
    h = await createHarness();
    await resetDb(h.prisma);
    await createAdmin(h.prisma);
    admin = cookieHeader(await loginCookies(h));
    for (const slug of ['open', 'limited', 'other-limit']) {
      await h.prisma.product.create({
        data: {
          slug,
          name: slug,
          price: 1000,
          status: 'PUBLISHED',
          deliverGithub: true,
          githubOwner: 'acme',
          githubRepo: 'saas-starter',
        },
      });
    }
    every = await optionIds(h, ['open']);
  });
  afterAll(() => h.close());

  it('offers every method when a product does not choose', () => {
    expect(every.length).toBeGreaterThan(0);
  });

  it('offers only the methods a product allows, saved from the admin', async () => {
    const product = await h.prisma.product.findUniqueOrThrow({ where: { slug: 'limited' } });
    const res = await h.http
      .patch(`/v1/admin/products/${product.id}`)
      .set('Cookie', admin)
      .send({ paymentMethods: [every[0]] })
      .expect(200);
    expect(res.body.paymentMethods).toEqual([every[0]]);
    expect(await optionIds(h, ['limited'])).toEqual([every[0]]);
  });

  it('offers only what every product in the cart allows', async () => {
    await h.prisma.product.update({
      where: { slug: 'other-limit' },
      data: { paymentMethods: ['manual:nothing-here'] },
    });
    expect(await optionIds(h, ['limited', 'open'])).toEqual([every[0]]);
    expect(await optionIds(h, ['limited', 'other-limit'])).toEqual([]);
  });

  it('shows a coming-soon product in the store but never sells it', async () => {
    const product = await h.prisma.product.findUniqueOrThrow({ where: { slug: 'open' } });
    const res = await h.http
      .patch(`/v1/admin/products/${product.id}`)
      .set('Cookie', admin)
      .send({ comingSoon: true })
      .expect(200);
    expect(res.body.comingSoon).toBe(true);
    const pub = await h.http.get('/v1/products/open').expect(200);
    expect(pub.body.comingSoon).toBe(true);
    await h.http
      .post('/v1/checkout/quote')
      .send({ items: [{ slug: 'open' }] })
      .expect(404);
    await h.http
      .patch(`/v1/admin/products/${product.id}`)
      .set('Cookie', admin)
      .send({ comingSoon: false })
      .expect(200);
    await h.http
      .post('/v1/checkout/quote')
      .send({ items: [{ slug: 'open' }] })
      .expect(200);
  });

  it('lists the repositories GitHub delivery can use', async () => {
    const res = await h.http
      .get('/v1/admin/settings/github/repositories')
      .set('Cookie', admin)
      .expect(200);
    expect(res.body).toEqual({
      configured: true,
      repositories: [{ owner: 'acme', name: 'saas-starter', private: true }],
      error: null,
    });
  });
});
