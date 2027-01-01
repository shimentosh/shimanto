import type { Metadata } from 'next';
import { site } from './site';

/** Per-route metadata with a canonical path. The title template adds "— Shimanto". */
export function pageMetadata({
  title,
  description,
  path,
  image,
}: {
  title: string;
  description: string;
  path: string;
  /** A share picture for this page, in place of the site's default one. */
  image?: { url: string; width?: number; height?: number; alt?: string };
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} — ${site.name}`,
      description,
      url: path,
      siteName: site.name,
      ...(image ? { images: [image] } : {}),
    },
    ...(image ? { twitter: { card: 'summary_large_image', images: [image.url] } } : {}),
  };
}
