import { SubscriberAccessSchema } from '@shimanto/types';
import { type NextRequest, NextResponse } from 'next/server';
import { tools } from '@/content/tools';
import { SKILL_TOKEN_COOKIE } from '@/lib/skill-access';
import { accountLibraryToken } from '@/lib/account-access';
import { lock, redirectTo, unlock } from '@/lib/skill-cookies';
import { sendApiJson } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

/**
 * A free tool's download, for subscribers: checks the access token (an httpOnly cookie) with the
 * API, then sends the browser on to the download (GitHub). Signed in to an account, that's enough
 * too (same email, same person). Neither: back to the email form.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = tools.find((t) => t.slug === slug);
  if (!tool) return redirectTo('/tools');
  // Paid tools are sold in the store, never handed out here.
  if (tool.price) return redirectTo(`/tools/${tool.slug}`);
  const page = `/tools/${tool.slug}`;

  const go = () =>
    new NextResponse(null, {
      status: 303,
      headers: { location: tool.href, 'cache-control': 'private, no-store' },
    });

  const token = request.cookies.get(SKILL_TOKEN_COOKIE)?.value;
  const { status, data } = token
    ? await sendApiJson('/v1/subscribers/access', { token })
    : { status: 403, data: undefined };
  const access = SubscriberAccessSchema.safeParse(data);
  if (status === 200 && access.success && access.data.access) return go();

  const fresh = status < 500 && status !== 0 ? await accountLibraryToken(request) : null;
  if (fresh) return unlock(go(), fresh);

  if (status === 0 || status >= 500) {
    return new NextResponse(
      'The download isn’t available right now. Please try again in a minute.',
      {
        status: 503,
        headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
      },
    );
  }
  return lock(redirectTo(`${page}?need=email#get`));
}
