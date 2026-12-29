import { SubscriberAccessSchema } from '@shimanto/types';
import { type NextRequest, NextResponse } from 'next/server';
import { tools } from '@/content/tools';
import { SKILL_TOKEN_COOKIE } from '@/lib/skill-access';
import { lock, redirectTo } from '@/lib/skill-cookies';
import { sendApiJson } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

/**
 * A free tool's download, for subscribers: checks the access token (an httpOnly cookie) with the
 * API, then sends the browser on to the download (GitHub). Without one, back to the email form.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = tools.find((t) => t.slug === slug);
  if (!tool) return redirectTo('/tools');
  // Paid tools are sold in the store, never handed out here.
  if (tool.price) return redirectTo(`/tools/${tool.slug}`);
  const page = `/tools/${tool.slug}`;

  const token = request.cookies.get(SKILL_TOKEN_COOKIE)?.value;
  if (!token) return lock(redirectTo(`${page}?need=email#get`));

  const { status, data } = await sendApiJson('/v1/subscribers/access', { token });
  const access = SubscriberAccessSchema.safeParse(data);
  if (status === 200 && access.success && access.data.status === 'CONFIRMED') {
    return new NextResponse(null, {
      status: 303,
      headers: { location: tool.href, 'cache-control': 'private, no-store' },
    });
  }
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
