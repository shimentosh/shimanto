import sharp from 'sharp';
import {
  type Harness,
  cookieHeader,
  createAdmin,
  createHarness,
  lastMailTo,
  loginCookies,
  mailsTo,
  resetDb,
  setCookies,
  tokenFrom,
} from './harness.js';

const ZIP = Buffer.concat([Buffer.from('PK\x03\x04', 'binary'), Buffer.alloc(64, 1)]);
const SKILL_MD = '---\nname: carousel-writer\n---\n\n# Carousel writer\n\nWrite carousels.\n';

describe('Skills library and email subscribers (e2e)', () => {
  let h: Harness;
  let admin: string;

  const skill = (body: Record<string, unknown>) =>
    h.http.post('/v1/admin/skills').set('Cookie', admin).send(body);
  const subscribe = (body: Record<string, unknown>) =>
    h.http.post('/v1/subscribers').send({ name: 'Reader Rahman', ...body });
  const image = async (name: string, alt: string) => {
    const png = await sharp({
      create: { width: 1200, height: 750, channels: 3, background: '#2C2E2A' },
    })
      .png()
      .toBuffer();
    const res = await h.http
      .post('/v1/admin/media')
      .set('Cookie', admin)
      .attach('file', png, name)
      .field('alt', alt)
      .expect(201);
    return res.body.id as string;
  };

  beforeAll(async () => {
    h = await createHarness({}, { distinctClients: true });
    await resetDb(h.prisma);
    await createAdmin(h.prisma);
    admin = cookieHeader(await loginCookies(h));
  });
  afterAll(() => h.close());

  it('keeps drafts off the site and publishes with a refresh of the library', async () => {
    await skill({ slug: 'empty', name: 'Empty', summary: 'Nothing', category: 'content' }).expect(
      422,
    );
    await skill({
      slug: 'access',
      name: 'Access',
      summary: 'x',
      category: 'content',
      content: 'x',
    }).expect(400);
    await skill({
      slug: 'bad',
      name: 'Bad',
      summary: 'x',
      category: 'astrology',
      content: 'x',
    }).expect(400);

    const created = await skill({
      slug: 'carousel-writer',
      name: 'Carousel writer',
      summary: 'Turns one idea into a ten-slide carousel.',
      category: 'content',
      tags: ['instagram', 'linkedin'],
      agents: ['claude-code', 'codex'],
      content: SKILL_MD,
    }).expect(201);
    expect(created.body).toMatchObject({ status: 'DRAFT', hasFile: false, downloads: 0 });

    await h.http.get('/v1/skills/carousel-writer').expect(404);
    expect((await h.http.get('/v1/skills').expect(200)).body).toEqual([]);

    await h.http
      .post(`/v1/admin/skills/${created.body.id}/publish`)
      .set('Cookie', admin)
      .expect(200);
    expect(h.jobs.history).toContainEqual({
      name: 'web.revalidate',
      data: { tags: ['skills', 'skills:carousel-writer'] },
    });
    const pub = await h.http.get('/v1/skills/carousel-writer').expect(200);
    expect(pub.body).toMatchObject({
      name: 'Carousel writer',
      category: 'content',
      agents: ['claude-code', 'codex'],
      preview: SKILL_MD.split('\n').slice(0, 18).join('\n'),
      lines: SKILL_MD.split('\n').length,
    });
    // A partial update changes only what it sends.
    const patched = await h.http
      .patch(`/v1/admin/skills/${created.body.id}`)
      .set('Cookie', admin)
      .send({ summary: 'Ten slides from one idea.' })
      .expect(200);
    expect(patched.body).toMatchObject({
      summary: 'Ten slides from one idea.',
      tags: ['instagram', 'linkedin'],
      agents: ['claude-code', 'codex'],
    });

    // The whole SKILL.md only comes with the download.
    expect(pub.body).not.toHaveProperty('content');
    expect(JSON.stringify(pub.body)).not.toMatch(/"id"|status|private\//);
  });

  it('emails the skill, confirms on the link and unlocks downloads', async () => {
    const email = 'reader@example.com';
    await subscribe({
      email: 'Reader@Example.com',
      skill: 'carousel-writer',
      source: '/skills/carousel-writer',
      utm: { utm_source: 'facebook' },
    }).expect(201);

    const mail = lastMailTo(h, email);
    expect(mail?.subject).toBe('Your free skill: Carousel writer');
    expect(mail?.text).toContain('Hi Reader,');
    const token = tokenFrom(mail, '/skills/access');
    expect(mail?.text).toContain('skill=carousel-writer');
    expect(mail?.text).toContain('/skills/unsubscribe?token=');

    // Not confirmed yet: no download.
    await h.http.post('/v1/skills/carousel-writer/download').send({ token }).expect(403);

    const access = await h.http.post('/v1/subscribers/access').send({ token }).expect(200);
    expect(access.body).toEqual({ email, status: 'CONFIRMED', access: true });

    const download = await h.http
      .post('/v1/skills/carousel-writer/download')
      .send({ token })
      .expect(200);
    expect(download.body).toEqual({
      kind: 'markdown',
      filename: 'carousel-writer.md',
      content: SKILL_MD,
    });
    await h.http
      .post('/v1/skills/carousel-writer/download')
      .send({ token: 'x'.repeat(43) })
      .expect(403);

    const list = await h.http.get('/v1/admin/subscribers').set('Cookie', admin).expect(200);
    expect(list.body.total).toBe(1);
    expect(list.body.items[0]).toMatchObject({
      email,
      status: 'CONFIRMED',
      source: '/skills/carousel-writer',
      firstSkill: 'carousel-writer',
      downloads: 1,
      // Confirming made the account with the same email; nothing bought yet.
      account: true,
      customer: false,
    });
    const stats = await h.http.get('/v1/admin/subscribers/stats').set('Cookie', admin).expect(200);
    expect(stats.body).toMatchObject({
      total: 1,
      confirmed: 1,
      last7Days: 1,
      topSkills: [{ skill: 'carousel-writer', count: 1 }],
    });
    expect((await h.http.get('/v1/skills/carousel-writer').expect(200)).body.downloads).toBe(1);
  });

  it('sends a zip through a short-lived link when one is attached', async () => {
    const file = await h.http
      .post('/v1/admin/files')
      .set('Cookie', admin)
      .attach('file', ZIP, 'seo-audit.zip')
      .expect(201);
    const created = await skill({
      slug: 'seo-audit',
      name: 'SEO audit',
      summary: 'Audits a page.',
      category: 'seo',
      fileId: file.body.id,
    }).expect(201);
    await h.http.post(`/v1/admin/skills/${created.body.id}/publish`).set('Cookie', admin);

    const token = tokenFrom(lastMailTo(h, 'reader@example.com'), '/skills/access');
    const download = await h.http.post('/v1/skills/seo-audit/download').send({ token }).expect(200);
    expect(download.body.kind).toBe('url');
    expect(download.body.url).toMatch(/^https?:\/\//);
  });

  it('caps emails per address, ignores bots and unsubscribes', async () => {
    const email = 'busy@example.com';
    for (let i = 0; i < 6; i++) await subscribe({ email });
    expect(mailsTo(h, email)).toHaveLength(4);

    await subscribe({ email: 'bot@example.com', website: 'spam' }).expect(201);
    expect(mailsTo(h, 'bot@example.com')).toHaveLength(0);

    const token = tokenFrom(lastMailTo(h, email), '/skills/access');
    await h.http.post('/v1/subscribers/unsubscribe').send({ token }).expect(200);
    const access = await h.http.post('/v1/subscribers/access').send({ token }).expect(200);
    expect(access.body.status).toBe('UNSUBSCRIBED');
    await h.http.post('/v1/skills/carousel-writer/download').send({ token }).expect(403);

    const csv = await h.http
      .get('/v1/admin/subscribers/export.csv')
      .set('Cookie', admin)
      .expect(200);
    expect(csv.text.split('\n')[0]).toBe(
      'email,name,status,source,first_skill,confirmed_at,created_at',
    );
    expect(csv.text).toContain('busy@example.com,Reader Rahman,UNSUBSCRIBED');
  });

  it('makes one account per email: a confirmed subscriber signs in with a code', async () => {
    const email = 'reader@example.com';
    const account = await h.prisma.customer.findUniqueOrThrow({ where: { email } });
    expect(account).toMatchObject({ name: 'Reader Rahman', passwordHash: null });
    expect(account.emailVerifiedAt).not.toBeNull();
    const before = mailsTo(h, email).length;
    await h.http.post('/v1/customer/auth/login-link').send({ email }).expect(202);
    expect(mailsTo(h, email)).toHaveLength(before + 1);
    expect(lastMailTo(h, email)?.text).toContain('/auth/link?token=');

    // Someone on the list from before accounts were linked gets one when they ask to sign in.
    await h.prisma.subscriber.create({
      data: {
        email: 'old@example.com',
        name: 'Old Reader',
        status: 'CONFIRMED',
        confirmedAt: new Date(),
      },
    });
    await h.http
      .post('/v1/customer/auth/login-link')
      .send({ email: 'old@example.com' })
      .expect(202);
    expect(lastMailTo(h, 'old@example.com')?.text).toContain('/auth/link?token=');
    expect(
      await h.prisma.customer.findUnique({ where: { email: 'old@example.com' } }),
    ).toMatchObject({ name: 'Old Reader' });

    // Never confirmed: no account, nothing sent.
    await subscribe({ email: 'pending@example.com' }).expect(201);
    const sent = mailsTo(h, 'pending@example.com').length;
    await h.http
      .post('/v1/customer/auth/login-link')
      .send({ email: 'pending@example.com' })
      .expect(202);
    expect(mailsTo(h, 'pending@example.com')).toHaveLength(sent);
    expect(
      await h.prisma.customer.findUnique({ where: { email: 'pending@example.com' } }),
    ).toBeNull();
  });

  it('opens the library to a signed-in account without the email form', async () => {
    await h.http.post('/v1/subscribers/from-account').expect(401);

    const email = 'buyer@example.com';
    await h.prisma.customer.create({ data: { email, name: 'Bina Buyer' } });
    await h.http.post('/v1/customer/auth/login-link').send({ email }).expect(202);
    const link = tokenFrom(lastMailTo(h, email), '/auth/link');
    const signIn = await h.http.post('/v1/customer/auth/link').send({ token: link }).expect(200);
    const cookie = cookieHeader(setCookies(signIn), ['sx_cs']);

    const res = await h.http.post('/v1/subscribers/from-account').set('Cookie', cookie).expect(200);
    expect(res.body).toMatchObject({ email, status: 'CONFIRMED', access: true });
    await h.http
      .post('/v1/skills/carousel-writer/download')
      .send({ token: res.body.token })
      .expect(200);
    expect(await h.prisma.subscriber.findUnique({ where: { email } })).toMatchObject({
      name: 'Bina Buyer',
      status: 'CONFIRMED',
      source: 'account',
    });

    // An account that hasn't proved its inbox is sent to the email form instead.
    await h.prisma.customer.update({ where: { email }, data: { emailVerifiedAt: null } });
    await h.http.post('/v1/subscribers/from-account').set('Cookie', cookie).expect(403);
  });

  it('needs an admin for the list and the skills', async () => {
    await h.http.get('/v1/admin/subscribers').expect(401);
    await h.http.post('/v1/admin/skills').send({}).expect(401);
  });

  it('emails a free tool, named from the site’s own tool list', async () => {
    const realFetch = globalThis.fetch;
    const spy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, init) =>
      String(url).endsWith('/tools.json')
        ? Response.json({
            tools: [
              { slug: 'shotmate', name: 'ShotMate', free: true },
              { slug: 'paid-app', name: 'Paid app', free: false },
            ],
          })
        : realFetch(url, init),
    );
    try {
      await subscribe({
        email: 'maker@example.com',
        tool: 'shotmate',
        source: 'tool:shotmate',
      }).expect(201);
      const mail = lastMailTo(h, 'maker@example.com');
      expect(mail?.subject).toBe('Your free download: ShotMate');
      expect(mail?.text).toContain('/tools/access?token=');
      expect(mail?.text).toContain('tool=shotmate');

      // A paid or unknown tool isn't handed out: the email opens the library instead.
      await subscribe({ email: 'other@example.com', tool: 'paid-app' }).expect(201);
      expect(lastMailTo(h, 'other@example.com')?.subject).toBe('Your free skills library');

      const list = await h.http
        .get('/v1/admin/subscribers?q=maker')
        .set('Cookie', admin)
        .expect(200);
      expect(list.body.items[0]).toMatchObject({ firstSkill: 'tool:shotmate' });
    } finally {
      spy.mockRestore();
    }
  });

  it('always asks for a name, and keeps the first one given', async () => {
    await h.http.post('/v1/subscribers').send({ email: 'nameless@example.com' }).expect(400);
    await subscribe({ email: 'named@example.com', name: 'Nadia' }).expect(201);
    // Someone else typing the same email can't rename them.
    await subscribe({ email: 'named@example.com', name: 'Somebody else' }).expect(201);
    const list = await h.http.get('/v1/admin/subscribers?q=nadia').set('Cookie', admin).expect(200);
    expect(list.body.items).toHaveLength(1);
    expect(list.body.items[0]).toMatchObject({ email: 'named@example.com', name: 'Nadia' });
  });

  it('shows a cover, screenshots, a demo and worked examples', async () => {
    const cover = await image('cover.png', 'The carousel it made');
    const shots = [await image('one.png', 'Step one'), await image('two.png', 'Step two')];
    const created = await skill({
      slug: 'thread-writer',
      name: 'Thread writer',
      summary: 'Turns a post into a thread.',
      category: 'writing',
      content: SKILL_MD,
      coverId: cover,
      galleryIds: shots,
      videoUrl: 'https://youtu.be/dQw4w9WgXcQ',
      demoUrl: 'https://example.com/thread',
      examples: [{ title: 'From a blog post', prompt: 'Make a thread of this', result: '1/ ...' }],
      requirements: ['Claude Code'],
    }).expect(201);
    await h.http.post(`/v1/admin/skills/${created.body.id}/publish`).set('Cookie', admin);

    const pub = (await h.http.get('/v1/skills/thread-writer').expect(200)).body;
    expect(pub.cover).toMatchObject({ id: cover, alt: 'The carousel it made' });
    expect(pub.gallery.map((g: { id: string }) => g.id)).toEqual(shots);
    expect(pub).toMatchObject({
      videoUrl: 'https://youtu.be/dQw4w9WgXcQ',
      demoUrl: 'https://example.com/thread',
      examples: [{ title: 'From a blog post', prompt: 'Make a thread of this', result: '1/ ...' }],
      requirements: ['Claude Code'],
    });

    // Reordering replaces the set; other fields stay.
    const patched = await h.http
      .patch(`/v1/admin/skills/${created.body.id}`)
      .set('Cookie', admin)
      .send({ galleryIds: [shots[1], shots[0]] })
      .expect(200);
    expect(patched.body.gallery.map((g: { id: string }) => g.id)).toEqual([shots[1], shots[0]]);
    expect(patched.body.cover.id).toBe(cover);

    // Only public images, and a YouTube link for the video.
    const zip = await h.http
      .post('/v1/admin/files')
      .set('Cookie', admin)
      .attach('file', ZIP, 'private.zip')
      .expect(201);
    await h.http
      .patch(`/v1/admin/skills/${created.body.id}`)
      .set('Cookie', admin)
      .send({ coverId: zip.body.id })
      .expect(422);
    await h.http
      .patch(`/v1/admin/skills/${created.body.id}`)
      .set('Cookie', admin)
      .send({ videoUrl: 'https://example.com/video' })
      .expect(400);
  });
});
