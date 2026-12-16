import type { Metadata } from 'next';
import { CLIENTOS_BD } from '@/content/clientos-bd';
import { CLIENTOS_NICHES, type NicheSlug } from '@/content/clientos-bd-niches';
import { getManualWallets } from '@/lib/manual-wallets';
import { pageMetadata } from '@/lib/seo';
import { getStoreProduct } from '@/lib/store';
import { clientOsOffer } from '../parts';
import { ClientOsNicheLanding } from './niche-landing';

/**
 * Pages sold at their own price: each checks out its own copy of the taka product, made with
 * Duplicate in the admin. Until that product is published, the page sells the main one.
 * Keep each slug in `src/proxy.ts` too, so it's sold in Bangladesh only.
 */
const OWN_PRODUCT: Partial<Record<NicheSlug, string>> = {
  // Paused: agencies sells the main product for now. Put this back for its own price (৳999).
  // agencies: 'clientosagencies',
};

/** The product a niche page sells: its own when published, else the main taka product. */
async function nicheProduct(slug: NicheSlug) {
  const own = OWN_PRODUCT[slug];
  return (own && (await getStoreProduct(own))) || getStoreProduct(CLIENTOS_BD.slug);
}

/**
 * A page's own product checks out with the Facebook ad tags the admin gives it, so Analytics
 * credits its sales to that campaign.
 */
function ownCheckout(slug: string) {
  return `/checkout?items=${slug}&utm_source=facebook&utm_medium=paid_social&utm_campaign=${slug}`;
}

/** A niche page's address: `/clientos/bd/<slug>`. */
export const nichePath = (slug: NicheSlug) => `${CLIENTOS_BD.base}/${slug}`;

/**
 * A niche page's title, description, canonical address and share card, with the store's price.
 * Paid traffic only, like `/clientos/bd`: kept out of search.
 */
export async function nicheMetadata(slug: NicheSlug): Promise<Metadata> {
  const copy = CLIENTOS_NICHES[slug];
  const { price } = clientOsOffer(await nicheProduct(slug));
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
  const product = await nicheProduct(slug);
  return (
    <ClientOsNicheLanding
      copy={CLIENTOS_NICHES[slug]}
      product={product}
      checkout={
        product && product.slug === OWN_PRODUCT[slug] ? ownCheckout(product.slug) : undefined
      }
      wallets={await getManualWallets(product?.slug ?? CLIENTOS_BD.slug)}
      path={nichePath(slug)}
    />
  );
}
