import { Icon } from '@shimanto/ui';
import { FeedBar, FeedButton, FeedEmpty, FeedIntro } from '@/components/feed/feed';
import { FeedFilter } from '@/components/feed/feed-filter';
import { FeedPage } from '@/components/feed/feed-page';
import { JsonLd } from '@/components/page/json-ld';
import { ProductRow } from '@/components/store/product-row';
import { type ProductKind, kindLabel } from '@/content/products';
import { pageMetadata } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';
import { getStoreProducts, isStoreOpen } from '@/lib/store';

/**
 * Re-rendered every 5 minutes. The Docker build has no API_URL, so the build-time page has only
 * the products described in code; without this it would stay that way forever, because no
 * tagged fetch ran for the API's publish webhook to refresh. After the first live render, the
 * `products` tag keeps it current on every admin change.
 */
export const revalidate = 300;

export const metadata = pageMetadata({
  title: 'Products',
  description:
    'Software, templates and systems by Shimanto: the tools built for real work first, then packaged for you.',
  path: '/products',
});

const promises = [
  { icon: 'bolt' as const, text: 'Clear delivery' },
  { icon: 'lock' as const, text: 'Secure checkout' },
  { icon: 'chat' as const, text: 'Real support' },
];

/** The store's tabs group product kinds the way a buyer thinks of them. */
const groupOf: Record<ProductKind, string> = {
  software: 'Software',
  saas: 'Software',
  ebook: 'Digital',
  course: 'Courses',
  digital: 'Digital',
  template: 'Templates',
  'source-code': 'Source code',
  system: 'AI systems',
  service: 'Services',
};

export default async function ProductsPage() {
  const products = await getStoreProducts();
  const open = isStoreOpen(products);
  // Featured first, then the rest in the store's order.
  const sorted = [...products].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));

  return (
    <FeedPage
      source="products-rail"
      bar={
        <FeedBar
          title="Products"
          subtitle={
            open
              ? `${products.length} product${products.length === 1 ? '' : 's'} in the store`
              : 'The store opens soon'
          }
        />
      }
    >
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          itemListElement: products
            .filter((p) => p.status !== 'sample')
            .map((p, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              url: absoluteUrl(`/products/${p.slug}`),
              name: p.name,
            })),
        }}
      />
      <FeedIntro>
        <p className="text-ink-soft">
          Software, ebooks, templates, source code, courses and services. The systems I build for my
          own work, packaged so you can run them too.
        </p>
        <ul className="text-ink-soft mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[14px]">
          {promises.map((p) => (
            <li key={p.text} className="inline-flex items-center gap-1.5">
              <Icon name={p.icon} className="size-4" />
              {p.text}
            </li>
          ))}
        </ul>
      </FeedIntro>

      {sorted.length > 0 ? (
        <FeedFilter
          label="Kinds of product"
          items={sorted.map((p) => ({
            key: p.slug,
            group: groupOf[p.kind] ?? kindLabel[p.kind],
            node: <ProductRow product={p} headingLevel="h2" />,
          }))}
        />
      ) : (
        <FeedEmpty title="The shelves are being stocked." body="Products land here as they ship." />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-6">
        <p className="min-w-0 flex-1 basis-64 text-[15px]">
          <span className="block font-bold">Need something custom?</span>
          <span className="text-ink-soft">Some products start as a client build.</span>
        </p>
        <FeedButton href="/collaborate?intent=PRODUCT_COLLABORATION" variant="outline">
          Talk about it
        </FeedButton>
      </div>
    </FeedPage>
  );
}
