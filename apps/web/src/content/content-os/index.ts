import { bn } from './bn';
import { en } from './en';
import type { ContentOsCopy } from './types';

export type { ContentOsCopy } from './types';

export const contentOsCopy = { en, bn } satisfies Record<string, ContentOsCopy>;
export type ContentOsLocale = keyof typeof contentOsCopy;

/**
 * Where each version of Content OS is sold. Bangladesh gets the Bangla pages at a local price in
 * taka (bKash, Nagad); everyone else gets English in dollars. The two sets of pages are separate
 * and open to anyone; `src/proxy.ts` only keeps the taka product's checkout inside Bangladesh.
 */
export interface ContentOsMarket {
  lang: ContentOsLocale;
  /** Where the pages live. */
  base: string;
  /** Store slug the buy buttons check out (a separate taka product for Bangladesh). */
  slug: string;
  /** Shown until the store answers (minor units). The store's price wins once it's live. */
  fallback: { amount: number; currency: string };
  /** The full price (minor units) shown struck through beside a lower local price. */
  fullPrice?: number;
}

export const CONTENT_OS_MARKETS: Record<ContentOsLocale, ContentOsMarket> = {
  en: {
    lang: 'en',
    base: '/content-os',
    slug: 'content-os',
    // $19 launch price; $50 is the regular value, shown struck through. Same as the store's.
    fallback: { amount: 1900, currency: 'USD' },
    fullPrice: 5000,
    // Offers (e.g. the first 100 buyers at $39) are automatic coupons, set in the admin.
  },
  bn: {
    lang: 'bn',
    base: '/content-os/bn',
    slug: 'content-os-bd',
    // ৳1,600, the launch price. The store's price wins once the product is live, so set it there too.
    fallback: { amount: 160000, currency: 'BDT' },
    // ৳2,000, shown struck through beside the launch price.
    fullPrice: 200000,
  },
};
