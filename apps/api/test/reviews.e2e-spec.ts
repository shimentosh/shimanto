import {
  type Harness,
  cookieHeader,
  createAdmin,
  createHarness,
  loginCookies,
  registerCustomer,
  resetDb,
} from './harness.js';

const revalidations = (h: Harness) =>
  h.jobs.history
    .filter((j) => j.name === 'web.revalidate')
    .map((j) => (j.data as { tags: string[] }).tags);

describe('Product reviews (e2e)', () => {
  let h: Harness;
  let admin: string;
  let buyer: string;
  let stranger: string;
  let productId: string;
  let reviewId: string;

  const review = {
    rating: 5,
    body: 'Saved me hours every week on my history channel.',
    displayName: 'Nadia K.',
    headline: 'History channel on YouTube',
  };

  beforeAll(async () => {
    h = await createHarness({}, { distinctClients: true });
    await resetDb(h.prisma);
    await createAdmin(h.prisma);
    admin = cookieHeader(await loginCookies(h));
    const registered = await registerCustomer(h, 'fan@buyer.test', 'Nadia Karim');
    buyer = registered.cookie;
    stranger = (await registerCustomer(h, 'nobody@buyer.test')).cookie;

    const product = await h.prisma.product.create({
      data: { slug: 'content-os', name: 'Content OS', price: 4900, status: 'PUBLISHED' },
    });
    productId = product.id;
    const customer = await h.prisma.customer.findUniqueOrThrow({
      where: { email: 'fan@buyer.test' },
    });
    await h.prisma.order.create({
      data: {
        customerId: customer.id,
        provider: 'MANUAL',
        currency: 'USD',
        subtotal: 4900,
        total: 4900,
        status: 'PAID',
        paymentStatus: 'PAID',
        paidAt: new Date(),
        items: {
          create: {
            productId,
            productName: 'Content OS',
            productSlug: 'content-os',
            productType: 'DIGITAL_PRODUCT',
            unitPrice: 4900,
            total: 4900,
          },
        },
      },
    });
  });
  afterAll(() => h.close());

  it('only lets a customer who owns the product review it', async () => {
    await h.http
      .put(`/v1/account/reviews/${productId}`)
      .set('Cookie', stranger)
      .send(review)
      .expect(403);
    await h.http.put(`/v1/account/reviews/${productId}`).send(review).expect(401);
  });

  it('validates the review', async () => {
    const res = await h.http
      .put(`/v1/account/reviews/${productId}`)
      .set('Cookie', buyer)
      .send({ ...review, rating: 0, body: 'short' })
      .expect(400);
    // Field issues, so the portal form can show each message under its field.
    const paths = (res.body.issues as Array<{ path: string }>).map((i) => i.path);
    expect(paths).toEqual(expect.arrayContaining(['rating', 'body']));
  });

  it('saves the review as waiting, and shows it with the owned product', async () => {
    const res = await h.http
      .put(`/v1/account/reviews/${productId}`)
      .set('Cookie', buyer)
      .send(review)
      .expect(200);
    expect(res.body).toMatchObject({ ...review, status: 'PENDING' });
    reviewId = res.body.id;

    const owned = await h.http.get('/v1/account/products').set('Cookie', buyer).expect(200);
    expect(owned.body[0].review).toMatchObject({ id: reviewId, status: 'PENDING' });
  });

  it('keeps waiting reviews off the site and off other customers', async () => {
    const pub = await h.http.get('/v1/products/content-os/reviews').expect(200);
    expect(pub.body).toEqual({ count: 0, average: null, breakdown: [0, 0, 0, 0, 0], reviews: [] });
    await h.http.get('/v1/admin/reviews').set('Cookie', buyer).expect(401);
  });

  it('lets an admin approve it, which publishes it and refreshes the pages', async () => {
    const waiting = await h.http
      .get('/v1/admin/reviews?status=PENDING')
      .set('Cookie', admin)
      .expect(200);
    expect(waiting.body.items).toHaveLength(1);
    expect(waiting.body.items[0]).toMatchObject({
      customer: { email: 'fan@buyer.test' },
      product: { slug: 'content-os' },
    });
    const dash = await h.http.get('/v1/admin/dashboard').set('Cookie', admin).expect(200);
    expect(dash.body.pendingReviews).toBe(1);

    const res = await h.http
      .patch(`/v1/admin/reviews/${reviewId}`)
      .set('Cookie', admin)
      .send({ status: 'APPROVED' })
      .expect(200);
    expect(res.body.status).toBe('APPROVED');
    expect(res.body.approvedAt).toBeTruthy();
    expect(revalidations(h)).toContainEqual(['reviews', 'reviews:content-os']);

    const pub = await h.http.get('/v1/products/content-os/reviews').expect(200);
    expect(pub.body).toMatchObject({ count: 1, average: 5 });
    expect(pub.body.reviews[0]).toMatchObject({
      rating: 5,
      displayName: 'Nadia K.',
      headline: 'History channel on YouTube',
    });
    // Nothing that identifies the customer goes public.
    expect(JSON.stringify(pub.body)).not.toContain('fan@buyer.test');
    expect(pub.body.reviews[0]).not.toHaveProperty('customerId');
  });

  it('sends an edited review back for approval and takes it off the site', async () => {
    const before = revalidations(h).length;
    const res = await h.http
      .put(`/v1/account/reviews/${productId}`)
      .set('Cookie', buyer)
      .send({ ...review, rating: 4 })
      .expect(200);
    expect(res.body).toMatchObject({ id: reviewId, rating: 4, status: 'PENDING' });
    expect(revalidations(h).length).toBe(before + 1);
    const pub = await h.http.get('/v1/products/content-os/reviews').expect(200);
    expect(pub.body.count).toBe(0);
  });

  it('lets an admin hide a review, and the customer delete their own', async () => {
    await h.http
      .patch(`/v1/admin/reviews/${reviewId}`)
      .set('Cookie', admin)
      .send({ status: 'HIDDEN' })
      .expect(200);
    await h.http.delete(`/v1/account/reviews/${productId}`).set('Cookie', stranger).expect(404);
    await h.http.delete(`/v1/account/reviews/${productId}`).set('Cookie', buyer).expect(204);
    const owned = await h.http.get('/v1/account/products').set('Cookie', buyer).expect(200);
    expect(owned.body[0].review).toBeNull();
  });
  it('lets an admin add a real review from elsewhere, shown with its source, never as verified', async () => {
    await h.http
      .post('/v1/admin/reviews')
      .set('Cookie', admin)
      .send({ productId, rating: 5, body: 'Great', displayName: 'Rafi' })
      .expect(400);
    await h.http
      .post('/v1/admin/reviews')
      .set('Cookie', admin)
      .send({
        productId,
        rating: 5,
        body: 'Great',
        displayName: 'Rafi',
        source: 'Facebook',
        date: '2999-01-01',
      })
      .expect(400);

    const before = revalidations(h).length;
    const added = await h.http
      .post('/v1/admin/reviews')
      .set('Cookie', admin)
      .send({
        productId,
        rating: 5,
        body: 'Posted every day for a month. Views tripled.',
        displayName: 'Rafi H.',
        headline: 'Finance Shorts',
        source: 'Facebook',
        date: '2026-11-02',
      })
      .expect(201);
    expect(added.body).toMatchObject({ status: 'APPROVED', customer: null, source: 'Facebook' });
    expect(revalidations(h).length).toBe(before + 1);

    const pub = await h.http.get('/v1/products/content-os/reviews').expect(200);
    const shown = pub.body.reviews.find((r: { id: string }) => r.id === added.body.id);
    expect(shown).toMatchObject({ verified: false, source: 'Facebook', displayName: 'Rafi H.' });
    expect(shown.date.startsWith('2026-11-02')).toBe(true);

    const edited = await h.http
      .patch(`/v1/admin/reviews/${added.body.id}`)
      .set('Cookie', admin)
      .send({ body: 'Posted every day for a month. Views went up 3x.', source: 'WhatsApp' })
      .expect(200);
    expect(edited.body).toMatchObject({ source: 'WhatsApp', status: 'APPROVED' });

    await h.http.delete(`/v1/admin/reviews/${added.body.id}`).set('Cookie', admin).expect(204);
    const after = await h.http.get('/v1/products/content-os/reviews').expect(200);
    expect(after.body.reviews.some((r: { id: string }) => r.id === added.body.id)).toBe(false);
  });

  it("never lets an admin rewrite or delete a customer's own review", async () => {
    const mine = await h.http
      .put(`/v1/account/reviews/${productId}`)
      .set('Cookie', buyer)
      .send(review)
      .expect(200);
    await h.http
      .patch(`/v1/admin/reviews/${mine.body.id}`)
      .set('Cookie', admin)
      .send({ body: 'Rewritten by the shop' })
      .expect(403);
    await h.http.delete(`/v1/admin/reviews/${mine.body.id}`).set('Cookie', admin).expect(403);
    const ok = await h.http
      .patch(`/v1/admin/reviews/${mine.body.id}`)
      .set('Cookie', admin)
      .send({ status: 'APPROVED' })
      .expect(200);
    expect(ok.body.status).toBe('APPROVED');
    const pub = await h.http.get('/v1/products/content-os/reviews').expect(200);
    expect(pub.body.reviews.find((r: { id: string }) => r.id === mine.body.id)).toMatchObject({
      verified: true,
      source: null,
    });
  });
});
