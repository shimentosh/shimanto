import type { Metadata } from 'next';
import { CLIENTOS_BD } from '@/content/clientos-bd';
import { CLIENTOS_NICHES, type NicheSlug } from '@/content/clientos-bd-niches';
import { getManualWallets } from '@/lib/manual-wallets';
import { pageMetadata } from '@/lib/seo';
import { getStoreProduct } from '@/lib/store';
import { clientOsOffer } from '../parts';
import { ClientOsNicheLanding } from './niche-landing';

/** A niche page's address: `/clientos/bd/<slug>`. */
export const nichePath = (slug: NicheSlug) => `${CLIENTOS_BD.base}/${slug}`;

/**
 * A niche page's title, description, canonical address and share card, with the store's price.
 * Paid traffic only, like `/clientos/bd`: kept out of search.
 */
export async function nicheMetadata(slug: NicheSlug): Promise<Metadata> {
  const copy = CLIENTOS_NICHES[slug];
  const { price } = clientOsOffer(await getStoreProduct(CLIENTOS_BD.slug));
  const title = copy.meta.title.replaceAll('{price}', price);
  const description = copy.meta.description.replaceAll('{price}', price);
  const meta = pageMetadata({ title, description, path: nichePath(slug) });
  const image = {
    url: copy.og.image,
    width: copy.og.width,
    height: copy.og.height,
    alt: copy.og.alt,
  };
  return {
    ...meta,
    title: { absolute: title },
    robots: { index: false, follow: false },
    icons: { icon: [{ url: '/clientos/mark.svg', type: 'image/svg+xml' }] },
    openGraph: { ...meta.openGraph, title, locale: 'en_BD', images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
}

/** A niche page, in English: the store's price and bKash / Nagad numbers. */
export async function NichePage({ slug }: { slug: NicheSlug }) {
  return (
    <ClientOsNicheLanding
      copy={CLIENTOS_NICHES[slug]}
      product={await getStoreProduct(CLIENTOS_BD.slug)}
      wallets={await getManualWallets(CLIENTOS_BD.slug)}
      path={nichePath(slug)}
    />
  );
}
