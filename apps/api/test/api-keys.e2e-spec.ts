import {
  type Harness,
  cookieHeader,
  createAdmin,
  createHarness,
  loginCookies,
  resetDb,
} from './harness.js';

describe('Admin API keys (e2e)', () => {
  let h: Harness;
  let session: string;

  beforeAll(async () => {
    h = await createHarness();
    await resetDb(h.prisma);
    await createAdmin(h.prisma);
    session = cookieHeader(await loginCookies(h));
  });
  afterAll(() => h.close());

  const create = async (body: Record<string, unknown> = { name: 'Claude on my Mac' }) =>
    (await h.http.post('/v1/admin/api-keys').set('Cookie', session).send(body).expect(201)).body;
  const bearer = (key: string) => ({ Authorization: `Bearer ${key}` });

  it('shows the key once, stores only a hash, and lists it without the secret', async () => {
    const created = await create();
    expect(created.key).toMatch(/^sxk_[A-Za-z0-9_-]{43}$/);
    expect(created.prefix).toBe(created.key.slice(0, 12));

    const row = await h.prisma.apiKey.findUniqueOrThrow({ where: { id: created.id } });
    expect(row.hash).not.toContain(created.key);

    const list = await h.http.get('/v1/admin/api-keys').set('Cookie', session).expect(200);
    expect(list.body).toHaveLength(1);
    expect(JSON.stringify(list.body)).not.toContain(created.key);
  });

  it('acts as its admin on admin endpoints and records last use', async () => {
    const { key, id } = await create();
    const me = await h.http.get('/v1/auth/me').set(bearer(key)).expect(200);
    expect(me.body.role).toBe('SUPER_ADMIN');
    await h.http.get('/v1/admin/products').set(bearer(key)).expect(200);
    await h.http.get('/v1/admin/dashboard').set(bearer(key)).expect(200);
    const row = await h.prisma.apiKey.findUniqueOrThrow({ where: { id } });
    expect(row.lastUsedAt).not.toBeNull();
  });

  it('cannot make keys, manage users or touch settings', async () => {
    const { key } = await create();
    await h.http.get('/v1/admin/api-keys').set(bearer(key)).expect(403);
    await h.http.post('/v1/admin/api-keys').set(bearer(key)).send({ name: 'sneaky' }).expect(403);
    await h.http.get('/v1/admin/users').set(bearer(key)).expect(403);
    await h.http.get('/v1/admin/settings/payments').set(bearer(key)).expect(403);
    await h.http.get('/v1/admin/settings/email').set(bearer(key)).expect(403);
    await h.http.get('/v1/admin/tracking').set(bearer(key)).expect(403);
  });

  it('stops working once revoked, expired, or when its admin is disabled', async () => {
    const revoked = await create();
    await h.http.delete(`/v1/admin/api-keys/${revoked.id}`).set('Cookie', session).expect(204);
    await h.http.get('/v1/admin/products').set(bearer(revoked.key)).expect(401);

    const expired = await create({ name: 'Short', expiresInDays: 1 });
    await h.prisma.apiKey.update({
      where: { id: expired.id },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    await h.http.get('/v1/admin/products').set(bearer(expired.key)).expect(401);

    await h.http.get('/v1/admin/products').set(bearer('sxk_not-a-real-key')).expect(401);

    const editor = await createAdmin(h.prisma, 'EDITOR', 'editor@shimanto.test');
    const editorSession = cookieHeader(await loginCookies(h, 'editor@shimanto.test'));
    const editorKey = (
      await h.http
        .post('/v1/admin/api-keys')
        .set('Cookie', editorSession)
        .send({ name: 'Editor key' })
        .expect(201)
    ).body;
    await h.http.get('/v1/admin/products').set(bearer(editorKey.key)).expect(200);
    await h.prisma.user.update({ where: { id: editor.id }, data: { disabledAt: new Date() } });
    await h.http.get('/v1/admin/products').set(bearer(editorKey.key)).expect(401);
  });

  it("only lists and revokes the signed-in admin's own keys", async () => {
    const mine = await create({ name: 'Mine' });
    await createAdmin(h.prisma, 'SUPER_ADMIN', 'other@shimanto.test');
    const other = cookieHeader(await loginCookies(h, 'other@shimanto.test'));
    const list = await h.http.get('/v1/admin/api-keys').set('Cookie', other).expect(200);
    expect(list.body).toHaveLength(0);
    await h.http.delete(`/v1/admin/api-keys/${mine.id}`).set('Cookie', other).expect(404);
  });
});

describe('API key access levels and the hosted MCP server (e2e)', () => {
  let h: Harness;
  let session: string;

  beforeAll(async () => {
    h = await createHarness();
    await resetDb(h.prisma);
    await createAdmin(h.prisma);
    session = cookieHeader(await loginCookies(h));
  });
  afterAll(() => h.close());

  const keyWith = async (access?: string) =>
    (
      await h.http
        .post('/v1/admin/api-keys')
        .set('Cookie', session)
        .send({ name: `${access ?? 'default'} key`, ...(access ? { access } : {}) })
        .expect(201)
    ).body as { key: string; access: string };
  const bearer = (key: string) => ({ Authorization: `Bearer ${key}` });
  const mcp = (body: object) =>
    h.http
      .post('/mcp')
      .set('Accept', 'application/json, text/event-stream')
      .set('Content-Type', 'application/json')
      .send({ jsonrpc: '2.0', id: 1, ...body });
  const toolsList = { method: 'tools/list', params: {} };

  it('makes full-access keys unless asked, and tells a key what it may do', async () => {
    const full = await keyWith();
    expect(full.access).toBe('FULL');
    const support = await keyWith('SUPPORT');
    const me = await h.http.get('/v1/admin/api-key').set(bearer(support.key)).expect(200);
    expect(me.body).toMatchObject({ name: 'SUPPORT key', access: 'SUPPORT' });
    await h.http.get('/v1/admin/api-key').set('Cookie', session).expect(404);
  });

  it('lets a read-only key look but change nothing', async () => {
    const { key } = await keyWith('READ');
    await h.http.get('/v1/admin/orders').set(bearer(key)).expect(200);
    const res = await h.http
      .post('/v1/admin/products')
      .set(bearer(key))
      .send({ name: 'Nope', slug: 'nope', price: 100 })
      .expect(403);
    expect(res.body.message).toContain('read-only');
    await h.http.post('/v1/admin/orders/missing/resend-confirmation').set(bearer(key)).expect(403);
  });

  it('lets a support key help buyers but not change the store or refund', async () => {
    const { key } = await keyWith('SUPPORT');
    // Allowed past the guard (then 404: no such order).
    await h.http.post('/v1/admin/orders/missing/resend-confirmation').set(bearer(key)).expect(404);
    await h.http.post('/v1/admin/orders/missing/refund').set(bearer(key)).expect(403);
    await h.http
      .post('/v1/admin/products')
      .set(bearer(key))
      .send({ name: 'Nope', slug: 'nope', price: 100 })
      .expect(403);
  });

  it('serves MCP over HTTP with only the tools the key may use', async () => {
    const full = await keyWith();
    const all = await mcp(toolsList).set(bearer(full.key)).expect(200);
    const fullNames = all.body.result.tools.map((t: { name: string }) => t.name);
    expect(fullNames).toEqual(expect.arrayContaining(['create_product', 'payment_link']));

    const read = await keyWith('READ');
    // Apps that only take a URL can put the key in it.
    const limited = await h.http
      .post(`/mcp?key=${read.key}`)
      .set('Accept', 'application/json, text/event-stream')
      .send({ jsonrpc: '2.0', id: 1, ...toolsList })
      .expect(200);
    const tools = limited.body.result.tools as Array<{
      name: string;
      annotations?: { readOnlyHint?: boolean };
    }>;
    expect(tools.map((t) => t.name)).toContain('payment_link');
    expect(tools.every((t) => t.annotations?.readOnlyHint)).toBe(true);
  });

  it('refuses MCP without an API key, even for a signed-in admin', async () => {
    await mcp(toolsList).expect(401);
    await mcp(toolsList).set('Cookie', session).expect(401);
    // Make the key before opening the request: supertest closes its server after each request,
    // so one opened first would point at a closed port.
    const { key } = await keyWith();
    await h.http.get('/mcp').set(bearer(key)).expect(405);
  });
});
