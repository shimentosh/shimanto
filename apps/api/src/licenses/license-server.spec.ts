import { loadEnv } from '../config/env.js';
import { HttpLicenseServer, type PartnerLicense } from './license-server.js';

const KEY = `cdk_prt_${'a'.repeat(43)}`;
const env = (extra: Record<string, string> = {}) =>
  loadEnv({
    DATABASE_URL: 'postgresql://x@localhost/x',
    JWT_ACCESS_SECRET: 'dev-secret-at-least-16',
    REVALIDATE_SECRET: 'dev-secret',
    VIBEMONK_PARTNER_KEY: KEY,
    ...extra,
  });

const license: PartnerLicense = {
  ref: 'shimanto-1042-1',
  id: 'lic_1',
  key: 'CLOS-AAAA-BBBB-CCCC-DDDD',
  keyLast4: 'DDDD',
  status: 'active',
  product: { slug: 'clientos', name: 'ClientOS' },
  updatesUntil: null,
  createdAt: '2026-12-08T00:00:00.000Z',
  revokedAt: null,
  revokedReason: null,
  activation: null,
  domainChanges: { used: 0, allowed: 3 },
  install: { command: 'curl … --license-key CLOS-AAAA-BBBB-CCCC-DDDD' },
};

/** Vibemonk answers errors as problem details: `detail` is the sentence, `message` repeats it. */
const problem = (status: number, detail: string) =>
  new Response(JSON.stringify({ status, detail, message: detail }), {
    status,
    headers: { 'content-type': 'application/problem+json' },
  });

describe('HttpLicenseServer (Vibemonk partner API)', () => {
  const fetchMock = vi.fn<typeof fetch>();
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('issues by ref with the partner key, to the partner URL', async () => {
    fetchMock.mockResolvedValue(Response.json(license));
    const server = new HttpLicenseServer(env());
    const got = await server.issue('shimanto-1042-1', {
      product: 'clientos',
      buyer: { email: 'a@b.co', name: 'A' },
      updateMonths: null,
    });
    expect(got.key).toBe(license.key);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://app.vibemonk.com/v1/partner/licenses/shimanto-1042-1');
    expect(init?.method).toBe('PUT');
    expect((init?.headers as Record<string, string>).authorization).toBe(`Bearer ${KEY}`);
    expect(JSON.parse(String(init?.body))).toEqual({
      product: 'clientos',
      buyer: { email: 'a@b.co', name: 'A' },
      updateMonths: null,
    });
  });

  it('reads "no license under that ref" as null, and any other 404 as our key refused', async () => {
    const server = new HttpLicenseServer(env());
    fetchMock.mockResolvedValueOnce(problem(404, 'No license with that reference.'));
    expect(await server.get('shimanto-1-1')).toBeNull();
    // A refused key is a bare 404, which Vibemonk fills with its default sentence.
    fetchMock.mockResolvedValueOnce(
      problem(404, "We couldn't find that, or you don't have access to it."),
    );
    await expect(server.get('shimanto-1-1')).rejects.toThrow('refused the partner key');
  });

  it('passes the server’s own sentence on, and says when it can’t be reached', async () => {
    const server = new HttpLicenseServer(env());
    fetchMock.mockResolvedValueOnce(problem(422, 'This key is not active anywhere.'));
    await expect(server.release('shimanto-1-1')).rejects.toMatchObject({
      message: 'The license server answered 422: This key is not active anywhere.',
      status: 422,
    });
    fetchMock.mockRejectedValueOnce(new Error('ECONNREFUSED'));
    await expect(server.revoke('shimanto-1-1', 'refunded')).rejects.toThrow(
      'could not be reached: ECONNREFUSED',
    );
  });

  it('asks for the installer kit by ref, and passes on why there is none', async () => {
    const kit = {
      version: '1.4.0',
      filename: 'clientos-kit-1.4.0.tar.gz',
      sha256: '3'.repeat(64),
      size: 2048,
      url: 'https://bucket.test/kit?sig=get',
    };
    fetchMock.mockResolvedValueOnce(Response.json(kit));
    const server = new HttpLicenseServer(env());
    expect(await server.installer('shimanto-1042-1')).toEqual(kit);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://app.vibemonk.com/v1/partner/licenses/shimanto-1042-1/installer');
    expect(init?.method).toBe('POST');
    fetchMock.mockResolvedValueOnce(
      problem(422, 'No ClientOS release is available to this key yet.'),
    );
    await expect(server.installer('shimanto-1042-1')).rejects.toMatchObject({
      status: 422,
      message: 'The license server answered 422: No ClientOS release is available to this key yet.',
    });
  });

  it('is not configured without a key, and never calls out', async () => {
    const server = new HttpLicenseServer(env({ VIBEMONK_PARTNER_KEY: '' }));
    expect(server.configured).toBe(false);
    await expect(server.get('shimanto-1-1')).rejects.toThrow('VIBEMONK_PARTNER_KEY');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
