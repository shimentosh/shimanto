import { SkillDownloadSchema } from '@shimanto/types';
import { type NextRequest, NextResponse } from 'next/server';
import { SKILL_SLUG, SKILL_TOKEN_COOKIE } from '@/lib/skill-access';
import { lock, redirectTo } from '@/lib/skill-cookies';
import { sendApiJson } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

/**
 * A subscriber's download. The access token rides in an httpOnly cookie; the API checks it,
 * counts the download and gives either a short-lived link to the zip or the SKILL.md text.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!SKILL_SLUG.test(slug)) return redirectTo('/skills');
  const page = `/skills/${slug}`;

  const token = request.cookies.get(SKILL_TOKEN_COOKIE)?.value;
  if (!token) return lock(redirectTo(`${page}?need=email#get`));

  const { status, data } = await sendApiJson(`/v1/skills/${slug}/download`, { token });
  if (status === 404) return redirectTo('/skills');
  if (status === 401 || status === 403) return lock(redirectTo(`${page}?need=email#get`));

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
    return new NextResponse(null, {
      status: 303,
      headers: { location: download.data.url, 'cache-control': 'private, no-store' },
    });
  }
  const filename = download.data.filename.replace(/[^\w.-]/g, '_');
  return new NextResponse(download.data.content, {
    headers: {
      'content-type': 'text/markdown; charset=utf-8',
      'content-disposition': `attachment; filename="${filename}"`,
      'cache-control': 'private, no-store',
    },
  });
}
