import Link from 'next/link';
import { PostRow } from '@/components/blog/post-row';
import {
  FeedBar,
  FeedButton,
  FeedEmpty,
  FeedHeading,
  FeedIntro,
  FeedRow,
  IconTile,
} from '@/components/feed/feed';
import { FeedPage } from '@/components/feed/feed-page';
import { BreadcrumbSchema } from '@/components/page/feed-bits';
import { ToolRow } from '@/components/page/tool-row';
import { resourceCategories, toneFor } from '@/content/catalog';
import { tools } from '@/content/tools';
import { postsIn } from '@/lib/blog';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Resources',
  description: 'Tools, templates and guides Shimanto uses and recommends, curated and original.',
  path: '/resources',
});

const linkClass = 'decoration-build underline underline-offset-4';

export default function ResourcesPage() {
  const posts = postsIn(['Automation', 'AI']);

  return (
    <FeedPage
      source="resources-rail"
      bar={<FeedBar title="Resources" subtitle="The toolbox, open · mine and curated" />}
    >
      <BreadcrumbSchema items={[{ label: 'Resources', href: '/resources' }]} />
      <FeedIntro>
        <p className="text-ink-soft">
          Tools, templates and guides I actually use. Mine and curated, always labelled which is
          which.
        </p>
      </FeedIntro>

      <section aria-labelledby="types-title">
        <FeedHeading id="types-title">Three shelves</FeedHeading>
        <ul aria-label="Resource types">
          {resourceCategories.map((c, i) =>
            c.name === 'Tools' ? (
              <li key={c.name}>
                <FeedRow
                  href="/tools"
                  lead={<IconTile icon={c.icon} tone={toneFor(i)} />}
                  title={c.name}
                  aside={
                    <span className="text-ink-soft text-[13px] font-medium">
                      {tools.length} of mine
                    </span>
                  }
                  text={c.note}
                />
              </li>
            ) : (
              <li key={c.name} className="border-ink/10 flex gap-3 border-b px-4 py-3">
                <IconTile icon={c.icon} tone={toneFor(i)} />
                <div className="min-w-0">
                  <h3 className="text-[15px] leading-snug font-bold">{c.name}</h3>
                  <p className="text-[15px] leading-[1.45]">{c.note}</p>
                </div>
              </li>
            ),
          )}
        </ul>
      </section>

      <section aria-labelledby="mine-title">
        <FeedHeading
          id="mine-title"
          action={
            <Link href="/tools" className={linkClass}>
              All tools
            </Link>
          }
        >
          Free tools I built
        </FeedHeading>
        <ul>
          {tools.map((tool) => (
            <li key={tool.slug}>
              <ToolRow tool={tool} />
            </li>
          ))}
        </ul>
      </section>

      <div className="border-ink/10 border-b">
        <FeedEmpty
          title="Curated picks are on the way."
          body="Templates, guides and the tools I pay for, each with a short note on why it earned its place and a clear label when it's an affiliate link."
        >
          <FeedButton href="/products" variant="outline">
            See the products
          </FeedButton>
        </FeedEmpty>
      </div>

      {posts.length > 0 && (
        <section aria-labelledby="notes-title">
          <FeedHeading
            id="notes-title"
            action={
              <Link href="/blog" className={linkClass}>
                All notes
              </Link>
            }
          >
            From the blog
          </FeedHeading>
          <ul>
            {posts.map((post) => (
              <li key={post.slug}>
                <PostRow post={post} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </FeedPage>
  );
}
