import { SkillDownloadSchema } from '@shimanto/types';
import { type NextRequest, NextResponse } from 'next/server';
import { SKILL_SLUG, SKILL_TOKEN_COOKIE } from '@/lib/skill-access';
import { accountLibraryToken } from '@/lib/account-access';
import { lock, redirectTo, unlock } from '@/lib/skill-cookies';
import { sendApiJson } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

/**
 * A subscriber's download. The access token rides in an httpOnly cookie; the API checks it,
 * counts the download and gives either a short-lived link to the zip or the SKILL.md text.
 * Signed in to an account instead? That opens the library too (same email, same person), and the
 * browser keeps the token from then on.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!SKILL_SLUG.test(slug)) return redirectTo('/skills');
  const page = `/skills/${slug}`;

  let token = request.cookies.get(SKILL_TOKEN_COOKIE)?.value;
  let fresh: string | null = null;
  if (!token) {
    fresh = await accountLibraryToken(request);
    if (!fresh) return lock(redirectTo(`${page}?need=email#get`));
    token = fresh;
  }

  let { status, data } = await sendApiJson(`/v1/skills/${slug}/download`, { token });
  if ((status === 401 || status === 403) && !fresh) {
    // An old or revoked browser token, but maybe a signed-in account: try that once.
    fresh = await accountLibraryToken(request);
    if (fresh)
      ({ status, data } = await sendApiJson(`/v1/skills/${slug}/download`, { token: fresh }));
  }
  if (status === 404) return redirectTo('/skills');
  if (status === 401 || status === 403) return lock(redirectTo(`${page}?need=email#get`));
  /** The response, with the account's token kept on this browser when it was just made. */
  const keep = (response: NextResponse) => (fresh ? unlock(response, fresh) : response);

  const download = SkillDownloadSchema.safeParse(data);
  if (status !== 200 || !download.success) {
    return new NextResponse(
      'The download isn’t available right now. Please try again in a minute.',
      {
        status: 503,
        headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
      },
    );
  }

  if (download.data.kind === 'url') {
    return keep(
      new NextResponse(null, {
        status: 303,
        headers: { location: download.data.url, 'cache-control': 'private, no-store' },
      }),
    );
  }
  const filename = download.data.filename.replace(/[^\w.-]/g, '_');
  return keep(
    new NextResponse(download.data.content, {
      headers: {
        'content-type': 'text/markdown; charset=utf-8',
        'content-disposition': `attachment; filename="${filename}"`,
        'cache-control': 'private, no-store',
      },
    }),
  );
}
