import type { Metadata } from 'next';
import { clientOsOffer } from '@/components/clientos/parts';
import { BanglaFrame } from '@/components/clientos/bn/bangla-frame';
import { ClientOsBnLanding } from '@/components/clientos/bn/landing-bn';
import { CLIENTOS_BD, showreel } from '@/content/clientos-bd';
import { clientOsBdBn, clientOsBn } from '@/content/clientos-bd-bn';
import { pageMetadata } from '@/lib/seo';
import { getManualWallets } from '@/lib/manual-wallets';
import { getStoreProduct } from '@/lib/store';

/** The price comes from the store; the API's revalidation webhook refreshes it on change. */
export const revalidate = 3600;

const PATH = CLIENTOS_BD.base;

/**
 * The ClientOS Bangladesh page, in Bangla, written for visitors from Facebook ads. The English
 * page, same product, price and checkout, is at `/clientos/bd/en`. Paid traffic only, kept out
 * of search.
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
    <BanglaFrame>
      <ClientOsBnLanding
        copy={clientOsBn}
        base={clientOsBdBn}
        product={await getStoreProduct(CLIENTOS_BD.slug)}
        wallets={await getManualWallets(CLIENTOS_BD.slug)}
        path={PATH}
      />
    </BanglaFrame>
  );
}
