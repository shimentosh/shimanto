import type { Metadata } from 'next';
import { ClientOsBdLanding } from '@/components/clientos/landing';
import { clientOsOffer } from '@/components/clientos/parts';
import { CLIENTOS_BD, clientOsBd, showreel } from '@/content/clientos-bd';
import { pageMetadata } from '@/lib/seo';
import { getStoreProduct } from '@/lib/store';

/** The price comes from the store; the API's revalidation webhook refreshes it on change. */
export const revalidate = 3600;

/**
 * UNPUBLISHED: the first ClientOS landing for Bangladesh, kept for later. A folder starting
 * with `_` is private in Next.js, so this page has no URL; rename the folder (e.g. to `v1`) to
 * publish it again. `/clientos/bd` now shows the lifetime-deal design.
 *
 * Paid traffic only, at a local price, so it stays out of search and the sitemap (like
 * getclientos.com/lp/get-clientos).
 */
export async function generateMetadata(): Promise<Metadata> {
  const { price } = clientOsOffer(await getStoreProduct(CLIENTOS_BD.slug));
  const title = clientOsBd.meta.title.replaceAll('{price}', price);
  const description = clientOsBd.meta.description.replaceAll('{price}', price);
  const meta = pageMetadata({ title, description, path: CLIENTOS_BD.base });
  return {
    ...meta,
    title: { absolute: title },
    robots: { index: false, follow: false },
    icons: { icon: [{ url: '/clientos/mark.svg', type: 'image/svg+xml' }] },
    openGraph: {
      ...meta.openGraph,
      title,
      images: [{ url: showreel.poster, width: 1280, height: 720, alt: 'ClientOS' }],
    },
  };
}

export default async function Page() {
  return <ClientOsBdLanding copy={clientOsBd} product={await getStoreProduct(CLIENTOS_BD.slug)} />;
}
