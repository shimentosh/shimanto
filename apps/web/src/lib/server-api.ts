import { PUBLIC_API_URL } from './public-env';

/**
 * Where server-side reads go: the in-stack API (`API_URL`) first, then the public API. The public
 * one matters at image build time, when `API_URL` isn't set: without it every page would be
 * prerendered with no products ("the store opens soon", "coming soon") until it revalidates.
 */
function apiBases(): string[] {
  const internal = process.env.API_URL?.replace(/\/+$/, '');
  return [...new Set([internal, PUBLIC_API_URL].filter((u): u is string => Boolean(u)))];
}

/**
 * GET a public API path (e.g. `/v1/products`) as JSON, cached by Next with the given tags. Never
 * throws: a 404 is `undefined` straight away; a network error, timeout or 5xx tries the next base,
 * then gives `undefined`.
 */
export async function getApiJson(
  path: string,
  cache: { tags: string[]; revalidate: number },
): Promise<unknown> {
  for (const base of apiBases()) {
    try {
      const res = await fetch(`${base}${path}`, {
        next: cache,
        signal: AbortSignal.timeout(4000),
      });
      if (res.ok) return await res.json();
      if (res.status < 500) return undefined;
    } catch {
      // Unreachable or slow: try the next base.
    }
  }
  return undefined;
}

/**
 * POST to a public API path that only reads (e.g. `/v1/checkout/quote`), cached by Next like
 * `getApiJson`. Same fallbacks; never throws.
 */
export async function postApiJson(
  path: string,
  body: unknown,
  cache: { tags: string[]; revalidate: number },
): Promise<unknown> {
  for (const base of apiBases()) {
    try {
      const res = await fetch(`${base}${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
        cache: 'force-cache',
        next: cache,
        signal: AbortSignal.timeout(4000),
      });
      if (res.ok) return await res.json();
      if (res.status < 500) return undefined;
    } catch {
      // Unreachable or slow: try the next base.
    }
  }
  return undefined;
}

/**
 * POST to the API from a route handler, uncached, for calls that change something (redeeming a
 * link, a download). Gives the status and the JSON body; a network failure is status 0.
 */
export async function sendApiJson(
  path: string,
  body: unknown,
  /** Extra request headers, e.g. a visitor's session cookie passed on to the API. */
  headers: Record<string, string> = {},
): Promise<{ status: number; data: unknown }> {
  for (const base of apiBases()) {
    try {
      const res = await fetch(`${base}${path}`, {
        method: 'POST',
        headers: { ...headers, 'content-type': 'application/json' },
        body: JSON.stringify(body),
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      });
      if (res.status >= 500) continue;
      return { status: res.status, data: await res.json().catch(() => undefined) };
    } catch {
      // Unreachable or slow: try the next base.
    }
  }
  return { status: 0, data: undefined };
}
