import type { NextRequest } from 'next/server';
import { SKILL_SLUG } from '@/lib/skill-access';
import { redirectTo, unlock } from '@/lib/skill-cookies';
import { sendApiJson } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

/**
 * The link in the skill email. Confirms the address with the API, remembers the subscriber on
 * this browser, and sends them to the skill, which starts the download (`?ready=1`).
 */
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token') ?? '';
  const skill = request.nextUrl.searchParams.get('skill') ?? '';
  const page = SKILL_SLUG.test(skill) ? `/skills/${skill}` : '/skills';

  if (token.length < 20 || token.length > 200) return redirectTo(`${page}?need=email#get`);

  const { status } = await sendApiJson('/v1/subscribers/access', { token });
  if (status !== 200) return redirectTo(`${page}?need=email#get`);

  return unlock(redirectTo(`${page}?ready=1#get`), token);
}
