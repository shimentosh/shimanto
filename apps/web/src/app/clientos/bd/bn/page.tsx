import type { Metadata } from 'next';
import { clientOsOffer } from '@/components/clientos/parts';
import { ClientOsBdLandingV2 } from '@/components/clientos/v2/landing-v2';
import { CLIENTOS_BD, showreel } from '@/content/clientos-bd';
import { clientOsBdBn, clientOsBdV2Bn } from '@/content/clientos-bd-bn';
import { pageMetadata } from '@/lib/seo';
import { getStoreProduct } from '@/lib/store';

/** The price comes from the store; the API's revalidation webhook refreshes it on change. */
export const revalidate = 3600;

const PATH = `${CLIENTOS_BD.base}/bn`;

/**
 * The ClientOS Bangladesh page in Bangla: the same page and price as `/clientos/bd`, in Bangla
 * with plain headlines. Paid traffic only, kept out of search like the English page.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { price } = clientOsOffer(await getStoreProduct(CLIENTOS_BD.slug));
  const title = clientOsBdBn.meta.title.replaceAll('{price}', price);
  const description = clientOsBdBn.meta.description.replaceAll('{price}', price);
  const meta = pageMetadata({ title, description, path: PATH });
  return {
    ...meta,
    title: { absolute: title },
    robots: { index: false, follow: false },
    icons: { icon: [{ url: '/clientos/mark.svg', type: 'image/svg+xml' }] },
    openGraph: {
      ...meta.openGraph,
      title,
      locale: 'bn_BD',
      images: [{ url: showreel.poster, width: 1280, height: 720, alt: 'ClientOS' }],
    },
  };
}

export default async function Page() {
  return (
    <ClientOsBdLandingV2
      copy={clientOsBdV2Bn}
      base={clientOsBdBn}
      product={await getStoreProduct(CLIENTOS_BD.slug)}
      lang="bn"
      path={PATH}
    />
  );
}
