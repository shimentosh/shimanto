import type { Metadata } from 'next';
import { clientOsOffer } from '@/components/clientos/parts';
import { ClientOsBdLandingV2 } from '@/components/clientos/v2/landing-v2';
import { CLIENTOS_BD, clientOsBd, showreel } from '@/content/clientos-bd';
import { clientOsBdV2 } from '@/content/clientos-bd-v2';
import { pageMetadata } from '@/lib/seo';
import { getStoreProduct } from '@/lib/store';

/** The price comes from the store; the API's revalidation webhook refreshes it on change. */
export const revalidate = 3600;

const PATH = `${CLIENTOS_BD.base}/en`;

/**
 * The ClientOS ad landing for Bangladesh in English (the lifetime-deal design): paid traffic
 * only, kept out of search. `/clientos/bd` itself is the Bangla page; the first design is
 * unpublished, in `../_v1/`.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { price } = clientOsOffer(await getStoreProduct(CLIENTOS_BD.slug));
  const title = clientOsBd.meta.title.replaceAll('{price}', price);
  const description = clientOsBd.meta.description.replaceAll('{price}', price);
  const meta = pageMetadata({ title, description, path: PATH });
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
  return (
    <ClientOsBdLandingV2
      copy={clientOsBdV2}
      base={clientOsBd}
      product={await getStoreProduct(CLIENTOS_BD.slug)}
      path={PATH}
    />
  );
}
