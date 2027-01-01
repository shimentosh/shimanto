import type { PublicArticle } from '@shimanto/types';
import { FeedPicture, FeedRow, IconTile } from '@/components/feed/feed';
import { readingMinutes } from '@/components/page/article';
import { shortDate } from '@/components/timeline/meta';
import type { Entry } from '@/content/catalog';
import { publishingOsCovers } from '@/content/publishing-os';
import { iconFor, worldFor } from '@/lib/blog';

/** One blog post in a list, laid out like a post: category, date, reading time, title, summary. */
export function PostRow({
  post,
  headingLevel,
}: {
  post: Entry & { cover?: PublicArticle['cover'] };
  headingLevel?: 'h2' | 'h3';
}) {
  const local = publishingOsCovers[post.slug];
  const minutes = post.body.length > 0 ? readingMinutes(post.body) : undefined;
  return (
    <FeedRow
      href={`/blog/${post.slug}`}
      headingLevel={headingLevel}
      lead={<IconTile icon={iconFor(post)} tone={worldFor(post)} />}
      title={post.title}
      meta={[post.category, shortDate(post.publishedAt), minutes && `${minutes} min read`]
        .filter(Boolean)
        .join(' · ')}
      text={post.summary}
    >
      {local ? (
        <FeedPicture src={local.src} alt={local.alt} />
      ) : post.cover ? (
        <FeedPicture src={post.cover.url} alt={post.cover.alt ?? ''} remote />
      ) : null}
    </FeedRow>
  );
}
