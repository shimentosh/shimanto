import { absoluteUrl } from '@/lib/site';
import { JsonLd } from './json-ld';
import type { Crumb } from './breadcrumbs';

/**
 * BreadcrumbList schema without the visible trail, for feed pages where the bar's back arrow
 * already shows the way up. Home is prepended, as in `Breadcrumbs`.
 */
export function BreadcrumbLd({ items }: { items: Crumb[] }) {
  const trail = [{ label: 'Home', href: '/' }, ...items];
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: trail.map((crumb, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: crumb.label,
          item: absoluteUrl(crumb.href),
        })),
      }}
    />
  );
}
