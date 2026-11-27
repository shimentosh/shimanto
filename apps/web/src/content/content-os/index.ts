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
    fallback: { amount: 11900, currency: 'USD' },
  },
  bn: {
    lang: 'bn',
    base: '/bn/content-os',
    slug: 'content-os-bd',
    fallback: { amount: 500000, currency: 'BDT' },
    // $119 in taka, so the saving reads against the real price.
    fullPrice: 1450000,
  },
};
