import Link from 'next/link';
import type { ReactNode } from 'react';
import { PostRow } from '@/components/blog/post-row';
import { FeedHeading } from '@/components/feed/feed';
import type { Entry } from '@/content/catalog';
import { absoluteUrl } from '@/lib/site';
import { JsonLd } from './json-ld';
import type { Crumb } from './breadcrumbs';

/*
 * Small pieces shared by the simpler feed-style pages (about, creative, lab, social and the rest).
 */

/** An inline link on cream: underlined in green, since green text fails contrast there. */
export const textLink = 'decoration-build font-semibold underline decoration-2 underline-offset-4';

/** The BreadcrumbList schema for a page whose visible trail is now the bar's back arrow. */
export function BreadcrumbSchema({ items }: { items: Crumb[] }) {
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

/** A row that is not a link: a tile, a bold title, a meta line and text. */
export function FeedStaticRow({
  lead,
  title,
  meta,
  text,
  children,
}: {
  lead: ReactNode;
  title: ReactNode;
  meta?: ReactNode;
  text?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="border-ink/10 flex gap-3 border-b px-4 py-3">
      {lead}
      <div className="min-w-0 flex-1">
        <h3 className="text-[15px] leading-snug font-bold">{title}</h3>
        {meta && <p className="text-ink-soft text-[14px]">{meta}</p>}
        {text && <p className="mt-0.5 text-[15px] leading-[1.45]">{text}</p>}
        {children}
      </div>
    </div>
  );
}

/** "From the blog": a heading and a few post rows. Renders nothing when there are no posts. */
export function FeedNotes({
  posts,
  title = 'From the blog',
  id = 'notes-title',
}: {
  posts: Entry[];
  title?: string;
  id?: string;
}) {
  if (posts.length === 0) return null;
  return (
    <section aria-labelledby={id}>
      <FeedHeading
        id={id}
        action={
          <Link href="/blog" className="decoration-build underline underline-offset-4">
            All notes
          </Link>
        }
      >
        {title}
      </FeedHeading>
      <ul>
        {posts.map((post) => (
          <li key={post.slug}>
            <PostRow post={post} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A closing line with an action or two, in the place of a big call-to-action band. */
export function FeedCta({
  title,
  body,
  children,
}: {
  title: ReactNode;
  body?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="border-ink/10 flex flex-wrap items-center justify-between gap-3 border-b px-4 py-5">
      <p className="min-w-0 flex-1 basis-64 text-[15px]">
        <span className="block font-bold">{title}</span>
        {body && <span className="text-ink-soft">{body}</span>}
      </p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
