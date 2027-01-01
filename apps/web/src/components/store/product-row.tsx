import type { IconName } from '@shimanto/ui';
import { FeedChips, FeedRow, IconTile } from '@/components/feed/feed';
import { type ProductKind, kindLabel } from '@/content/products';
import { type StoreProduct, livePrice } from '@/lib/store';
import { PriceTag } from './price-tag';
import { ProductArt } from './product-art';
import { StatusChip } from './product-card';

const kindIcon: Record<ProductKind, IconName> = {
  software: 'monitor',
  saas: 'cloud',
  ebook: 'book',
  course: 'play',
  digital: 'download',
  template: 'layers',
  'source-code': 'code',
  system: 'cpu',
  service: 'briefcase',
};

/** One product in the store, laid out like a post: kind, name, price, what it is, its picture. */
export function ProductRow({
  product,
  headingLevel,
}: {
  product: StoreProduct;
  headingLevel?: 'h2' | 'h3';
}) {
  const live = livePrice(product);
  return (
    <FeedRow
      href={`/products/${product.slug}`}
      headingLevel={headingLevel}
      lead={<IconTile icon={kindIcon[product.kind]} tone={product.world} />}
      title={product.name}
      meta={[kindLabel[product.kind], product.badge].filter(Boolean).join(' · ')}
      aside={<PriceTag label={live.label} wasLabel={live.wasLabel} saving={live.saving} />}
      text={product.tagline}
    >
      <StatusChip product={product} className="mt-2" />
      <ProductArt product={product} className="mt-3 aspect-[16/9] rounded-2xl" />
      {product.highlights.length > 0 && (
        <FeedChips items={product.highlights.slice(0, 3).map((h) => `✓ ${h}`)} />
      )}
    </FeedRow>
  );
}
