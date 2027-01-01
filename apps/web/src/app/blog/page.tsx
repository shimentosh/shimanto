import { PostRow } from '@/components/blog/post-row';
import { FeedBar, FeedButton, FeedEmpty, FeedIntro } from '@/components/feed/feed';
import { FeedFilter } from '@/components/feed/feed-filter';
import { FeedPage } from '@/components/feed/feed-page';
import { JsonLd } from '@/components/page/json-ld';
import { getAllPosts } from '@/lib/articles';
import { pageMetadata } from '@/lib/seo';
import { absoluteUrl, site } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Blog',
  description:
    'Founder notes on business, marketing, technology, AI, automation and product building by Shimanto.',
  path: '/blog',
});

/** Articles written in the admin or by a bot come from the API: refreshed when one changes. */
export const revalidate = 3600;

export default async function BlogPage() {
  const all = await getAllPosts();

  return (
    <FeedPage
      source="blog-rail"
      bar={<FeedBar title="Blog" subtitle={`${all.length} notes from the build`} />}
    >
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: `${site.name}'s blog`,
          url: absoluteUrl('/blog'),
          author: { '@type': 'Person', name: site.name },
        }}
      />
      <FeedIntro className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-ink-soft min-w-0 flex-1 basis-64">
          Lessons, frameworks and opinions on business, marketing, AI and automation, written while
          building.
        </p>
        <FeedButton href="/rss.xml" variant="outline">
          RSS
        </FeedButton>
      </FeedIntro>

      {all.length > 0 ? (
        <FeedFilter
          label="Categories"
          items={all.map((post) => ({
            key: post.slug,
            group: post.category,
            node: <PostRow post={post} headingLevel="h2" />,
          }))}
        />
      ) : (
        <FeedEmpty
          title="The first notes are being written."
          body="Founder notes, marketing breakdowns and AI experiments land here first."
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-6">
        <p className="min-w-0 flex-1 basis-64 text-[15px]">
          <span className="block font-bold">Got a question?</span>
          <span className="text-ink-soft">
            Send a business, marketing or automation problem. The good ones become notes.
          </span>
        </p>
        <FeedButton href="/collaborate?intent=OTHER" variant="outline">
          Ask me
        </FeedButton>
      </div>
    </FeedPage>
  );
}
