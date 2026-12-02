import { type ProductCommunityLink, ProductCommunityLinkSchema } from '@shimanto/types';

/**
 * A product's stored community links read back leniently: malformed entries are dropped rather
 * than failing a page or an email. Buyers only: never put these in a public response.
 */
export function communityLinksOf(value: unknown): ProductCommunityLink[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const parsed = ProductCommunityLinkSchema.safeParse(item);
    return parsed.success ? [parsed.data] : [];
  });
}

/**
 * The setup guides of an order's products, in order, each URL once: what buyers get with their
 * delivery to set the product up step by step.
 */
export function setupGuidesOf(
  products: Array<{ name: string; setupGuideUrl: string | null }>,
): Array<{ product: string; url: string }> {
  const seen = new Set<string>();
  const guides: Array<{ product: string; url: string }> = [];
  for (const p of products) {
    if (!p.setupGuideUrl || seen.has(p.setupGuideUrl)) continue;
    seen.add(p.setupGuideUrl);
    guides.push({ product: p.name, url: p.setupGuideUrl });
  }
  return guides;
}

/** Several products' links as one list, in order, each URL once (two products can share a group). */
export function mergeCommunityLinks(lists: unknown[]): ProductCommunityLink[] {
  const seen = new Set<string>();
  const merged: ProductCommunityLink[] = [];
  for (const link of lists.flatMap(communityLinksOf)) {
    if (seen.has(link.url)) continue;
    seen.add(link.url);
    merged.push(link);
  }
  return merged;
}
