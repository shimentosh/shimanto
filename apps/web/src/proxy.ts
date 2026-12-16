import { type NextRequest, NextResponse } from 'next/server';

/**
 * Content OS is sold in two markets: Bangladesh gets a taka product at a local price, everyone else
 * the dollar product. The English (/content-os) and Bangla (/content-os/bn) pages are separate and
 * open to everyone; nothing here moves visitors between them. This only keeps the taka product
 * from being checked out outside Bangladesh, using the country Cloudflare sends (CF-IPCountry).
 *
 * ClientOS has a taka product for Bangladesh too (`/clientos/bd`). Its worldwide packages are sold
 * in Vibemonk's store, so outside Bangladesh its checkout goes there instead.
 */
const EN_PRODUCT = 'content-os';
const BD_PRODUCT = 'content-os-bd';
const CLIENTOS_BD_PRODUCT = 'clientos-bd';
/** Landing pages' own copies of it, at their own price (see `niche-route.tsx`). */
const CLIENTOS_BD_COPIES = new Set(['clientosagencies']);
/** The taka product, or a landing page's own copy of it. */
const isClientOsBd = (slug: string) =>
  slug === CLIENTOS_BD_PRODUCT ||
  slug.startsWith(`${CLIENTOS_BD_PRODUCT}-`) ||
  CLIENTOS_BD_COPIES.has(slug);
const CLIENTOS_WORLD_URL = 'https://app.vibemonk.com/services/clientos?package=standard';

/** The visitor's country, or null when unknown (local dev without Cloudflare, Tor, unknown IPs). */
function countryOf(request: NextRequest): string | null {
  // Testing outside production: ?country=BD (or US) stands in for Cloudflare.
  if (process.env.NODE_ENV !== 'production') {
    const forced = request.nextUrl.searchParams.get('country');
    if (forced) return forced.toUpperCase();
  }
  const country = request.headers.get('cf-ipcountry')?.toUpperCase();
  return country && country !== 'XX' && country !== 'T1' ? country : null;
}

export function proxy(request: NextRequest) {
  const country = countryOf(request);
  if (!country || country === 'BD') return NextResponse.next();

  const items = request.nextUrl.searchParams.get('items');
  if (items?.split(',').some(isClientOsBd)) {
    return outsideBangladesh(NextResponse.redirect(CLIENTOS_WORLD_URL, 307));
  }
  if (!items?.split(',').includes(BD_PRODUCT)) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.searchParams.set(
    'items',
    items
      .split(',')
      .map((slug) => (slug === BD_PRODUCT ? EN_PRODUCT : slug))
      .join(','),
  );
  return outsideBangladesh(NextResponse.redirect(url, 307));
}

/** A redirect that depends on where the visitor is: never cache it. */
function outsideBangladesh(response: NextResponse) {
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('Vary', 'CF-IPCountry');
  return response;
}

export const config = {
  matcher: ['/checkout'],
};
