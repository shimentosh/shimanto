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

const ARTICLE = {
  slug: 'why-i-build-systems',
  title: 'Why I build systems',
  summary: 'The short version of a long habit.',
  body: '## Start\n\nSystems beat effort.\n\n- One\n- Two',
  category: 'Founder notes',
};

describe('Timeline posts, threads and articles (e2e)', () => {
  let h: Harness;
  let admin: string;

  const post = (body: Record<string, unknown>) =>
    h.http.post('/v1/admin/updates').set('Cookie', admin).send(body);
  const article = (body: Record<string, unknown>) =>
    h.http.post('/v1/admin/articles').set('Cookie', admin).send(body);

  beforeAll(async () => {
    h = await createHarness();
    await resetDb(h.prisma);
    await createAdmin(h.prisma);
    admin = cookieHeader(await loginCookies(h));
  });
  afterAll(() => h.close());

  it('keeps the admin routes for admins', async () => {
    await h.http.get('/v1/admin/updates').expect(401);
    await h.http.post('/v1/admin/updates').send({ body: 'Hi' }).expect(401);
    await h.http.get('/v1/admin/articles').expect(401);
  });

  it('posts, threads and dates updates, and keeps drafts off the site', async () => {
    const head = await post({
      body: 'Shipped ScaleKit today',
      link: 'https://shimanto.xyz/tools/scalekit',
    }).expect(201);
    expect(head.body).toMatchObject({ status: 'PUBLISHED', pinned: false, parentId: null });
    expect(head.body.publishedAt).toBeTruthy();
    expect(revalidations(h)).toContainEqual(['updates']);

    const reply = await post({ body: 'Part two', parentId: head.body.id, pinned: true }).expect(
      201,
    );
    expect(reply.body).toMatchObject({ parentId: head.body.id, pinned: false });

    // A reply goes under the first post, never under another reply.
    const deep = await post({ body: 'Part three', parentId: reply.body.id }).expect(422);
    expect(deep.body.message).toContain('first post of a thread');
    await post({ body: 'Lost', parentId: 'nope' }).expect(422);

    // No dates in the future; past dates log earlier work in place.
    const future = new Date(Date.now() + 86_400_000).toISOString();
    await post({ body: 'Tomorrow', publishedAt: future }).expect(422);
    const old = await post({
      body: 'Started the site',
      publishedAt: '2026-10-05T09:00:00.000Z',
    }).expect(201);
    expect(old.body.publishedAt).toBe('2026-10-05T09:00:00.000Z');

    const draft = await post({ body: 'Secret plan', status: 'DRAFT' }).expect(201);
    expect(draft.body.publishedAt).toBeNull();

    await post({ body: '' }).expect(400);
    await post({ body: 'x'.repeat(2001) }).expect(400);

    const list = await h.http.get('/v1/updates').expect(200);
    expect(list.body.map((u: { body: string }) => u.body)).toEqual([
      'Shipped ScaleKit today',
      'Started the site',
    ]);
    expect(list.body[0].thread).toEqual([
      expect.objectContaining({ id: reply.body.id, body: 'Part two' }),
    ]);
    expect(list.body[0]).not.toHaveProperty('status');

    // A reply's id opens its whole thread; drafts are not found.
    const viaReply = await h.http.get(`/v1/updates/${reply.body.id}`).expect(200);
    expect(viaReply.body.id).toBe(head.body.id);
    await h.http.get(`/v1/updates/${draft.body.id}`).expect(404);

    const all = await h.http.get('/v1/admin/updates').set('Cookie', admin).expect(200);
    expect(all.body).toHaveLength(4);
    expect(all.body.find((u: { id: string }) => u.id === head.body.id).replies).toBe(1);
  });

  it('pins, publishes and deletes a thread with its replies', async () => {
    const list = await h.http.get('/v1/admin/updates').set('Cookie', admin).expect(200);
    const draft = list.body.find((u: { body: string }) => u.body === 'Secret plan');
    const old = list.body.find((u: { body: string }) => u.body === 'Started the site');
    const head = list.body.find((u: { body: string }) => u.body === 'Shipped ScaleKit today');

    const posted = await h.http
      .patch(`/v1/admin/updates/${draft.id}`)
      .set('Cookie', admin)
      .send({ status: 'PUBLISHED' })
      .expect(200);
    expect(posted.body.publishedAt).toBeTruthy();

    await h.http
      .patch(`/v1/admin/updates/${old.id}`)
      .set('Cookie', admin)
      .send({ pinned: true })
      .expect(200);
    const pub = await h.http.get('/v1/updates').expect(200);
    expect(pub.body[0]).toMatchObject({ id: old.id, pinned: true });

    await h.http.delete(`/v1/admin/updates/${head.id}`).set('Cookie', admin).expect(204);
    const after = await h.http.get('/v1/admin/updates').set('Cookie', admin).expect(200);
    expect(after.body.map((u: { body: string }) => u.body).sort()).toEqual([
      'Secret plan',
      'Started the site',
    ]);
  });

  it('writes, publishes, edits and deletes articles', async () => {
    const created = await article(ARTICLE).expect(201);
    expect(created.body).toMatchObject({ status: 'DRAFT', publishedAt: null, tags: [] });
    await h.http.get('/v1/articles').expect(200).expect([]);
    await h.http.get(`/v1/articles/${ARTICLE.slug}`).expect(404);

    // One slug per article; a bad slug or category is refused.
    const clash = await article({ ...ARTICLE, title: 'Again' }).expect(422);
    expect(clash.body.message).toContain('already uses this slug');
    await article({ ...ARTICLE, slug: 'Bad Slug' }).expect(400);
    await article({ ...ARTICLE, slug: 'other', category: 'Astrology' }).expect(400);

    const published = await h.http
      .patch(`/v1/admin/articles/${ARTICLE.slug}`)
      .set('Cookie', admin)
      .send({ status: 'PUBLISHED', tags: ['systems'] })
      .expect(200);
    expect(published.body.publishedAt).toBeTruthy();
    expect(revalidations(h)).toContainEqual(
      expect.arrayContaining(['articles', `articles:${ARTICLE.slug}`]),
    );

    const list = await h.http.get('/v1/articles').expect(200);
    expect(list.body).toEqual([
      expect.objectContaining({ slug: ARTICLE.slug, tags: ['systems'], cover: null }),
    ]);
    const one = await h.http.get(`/v1/articles/${ARTICLE.slug}`).expect(200);
    expect(one.body.body).toContain('Systems beat effort.');

    // Renaming the slug moves it; the old address is gone.
    await h.http
      .patch(`/v1/admin/articles/${created.body.id}`)
      .set('Cookie', admin)
      .send({ slug: 'systems-over-effort' })
      .expect(200);
    await h.http.get(`/v1/articles/${ARTICLE.slug}`).expect(404);
    await h.http.get('/v1/articles/systems-over-effort').expect(200);

    await h.http.delete('/v1/admin/articles/systems-over-effort').set('Cookie', admin).expect(204);
    await h.http.get('/v1/articles').expect(200).expect([]);
  });
});
