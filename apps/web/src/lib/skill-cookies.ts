import { NextResponse } from 'next/server';
import { SKILL_COOKIE_MAX_AGE, SKILL_TOKEN_COOKIE, SKILL_UNLOCKED_COOKIE } from './skill-access';

const secure = process.env.NODE_ENV === 'production';

/**
 * A redirect to a path on this site. The Location stays relative, so it works the same behind the
 * proxy as locally; `private, no-store` keeps it (and its cookies) out of every cache.
 */
export function redirectTo(path: string) {
  return new NextResponse(null, {
    status: 303,
    headers: { location: path, 'cache-control': 'private, no-store' },
  });
}

/**
 * Remembers a subscriber on this browser for a year: the token for downloads, a flag for the page.
 * Site-wide, so one email unlocks every free skill and tool.
 */
export function unlock(response: NextResponse, token: string) {
  const base = { path: '/', sameSite: 'lax' as const, secure, maxAge: SKILL_COOKIE_MAX_AGE };
  response.cookies.set(SKILL_TOKEN_COOKIE, token, { ...base, httpOnly: true });
  response.cookies.set(SKILL_UNLOCKED_COOKIE, '1', base);
  return response;
}

/** Forgets the subscriber (a revoked token, or they unsubscribed). */
export function lock(response: NextResponse) {
  response.cookies.set(SKILL_TOKEN_COOKIE, '', { path: '/', maxAge: 0 });
  response.cookies.set(SKILL_UNLOCKED_COOKIE, '', { path: '/', maxAge: 0 });
  return response;
}
