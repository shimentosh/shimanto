import type { NextRequest } from 'next/server';
import { tools } from '@/content/tools';
import { redirectTo, unlock } from '@/lib/skill-cookies';
import { sendApiJson } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

/**
 * The link in a free tool's email. Confirms the address with the API, remembers the subscriber on
 * this browser, and sends them to the tool's page, which starts the download (`?ready=1`).
 */
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token') ?? '';
  const slug = request.nextUrl.searchParams.get('tool') ?? '';
  const tool = tools.find((t) => t.slug === slug && !t.price);
  const page = tool ? `/tools/${tool.slug}` : '/tools';

  if (token.length < 20 || token.length > 200) return redirectTo(`${page}?need=email#get`);

  const { status } = await sendApiJson('/v1/subscribers/access', { token });
  if (status !== 200) return redirectTo(`${page}?need=email#get`);

  return unlock(redirectTo(`${page}?ready=1#get`), token);
}
