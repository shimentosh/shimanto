import { AccountAccessSchema } from '@shimanto/types';
import type { NextRequest } from 'next/server';
import { sendApiJson } from './server-api';

/** The store account's session cookie, set by the API on the shared parent domain. */
const CUSTOMER_COOKIE = 'sx_cs';

/**
 * A visitor signed in to their account is the same person as the subscriber with that email, so
 * the library opens without the email form: the API hands back a library token for the account
 * (made or confirmed on the spot), which the caller keeps in the usual cookie. Null when nobody
 * is signed in, the account hasn't confirmed its email yet, or the API can't be reached.
 */
export async function accountLibraryToken(request: NextRequest): Promise<string | null> {
  const session = request.cookies.get(CUSTOMER_COOKIE)?.value;
  if (!session) return null;
  const { status, data } = await sendApiJson(
    '/v1/subscribers/from-account',
    {},
    { cookie: `${CUSTOMER_COOKIE}=${encodeURIComponent(session)}` },
  );
  const access = AccountAccessSchema.safeParse(data);
  return status === 200 && access.success ? access.data.token : null;
}
