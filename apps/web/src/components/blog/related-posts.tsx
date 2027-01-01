import { cn } from '@shimanto/ui';
import Link from 'next/link';
import { FeedHeading } from '@/components/feed/feed';
import type { Entry } from '@/content/catalog';
import { PostRow } from './post-row';

/** "Keep reading": a heading and the posts as feed rows. Renders nothing when there are no posts. */
export function RelatedPosts({
  posts,
  eyebrow = 'From the blog',
  title = 'Start with these notes.',
  className,
}: {
  posts: Entry[];
  /** The section's accessible description. */
  eyebrow?: string;
  title?: string;
  className?: string;
}) {
  if (posts.length === 0) return null;
  return (
    <section aria-label={`${eyebrow}: ${title}`} className={cn(className)}>
      <FeedHeading
        action={
          <Link href="/blog" className="decoration-build underline decoration-2 underline-offset-4">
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
