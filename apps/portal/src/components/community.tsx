import type { ProductCommunityLink } from '@shimanto/types';
import { ActionButton } from '@shimanto/ui';
import { Panel } from './panel';

/** Every owned product's invites as one list, each link once (products can share a group). */
export function ownedCommunity(
  products: Array<{ communityLinks?: ProductCommunityLink[] }>,
): ProductCommunityLink[] {
  const seen = new Set<string>();
  const links: ProductCommunityLink[] = [];
  for (const link of products.flatMap((p) => p.communityLinks ?? [])) {
    if (seen.has(link.url)) continue;
    seen.add(link.url);
    links.push(link);
  }
  return links;
}

/** One button per invite, opening in a new tab. */
export function CommunityLinks({ links }: { links: ProductCommunityLink[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {links.map((link) => (
        <ActionButton
          key={link.url}
          size="sm"
          variant="secondary"
          icon="external"
          href={link.url}
          external
          rel="noopener noreferrer"
        >
          {link.label}
        </ActionButton>
      ))}
    </div>
  );
}

/**
 * The product's community (WhatsApp group, Discord server, Telegram channel…), for buyers only:
 * the API sends these links only for products the customer owns. Renders nothing without links.
 */
export function CommunityPanel({
  links,
  description = 'Ask questions, get help and meet other buyers. These invites are for customers, so please keep them to yourself.',
  className,
}: {
  links: ProductCommunityLink[];
  description?: string;
  className?: string;
}) {
  if (!links.length) return null;
  return (
    <Panel icon="users" title="Community" description={description} className={className}>
      <CommunityLinks links={links} />
    </Panel>
  );
}
