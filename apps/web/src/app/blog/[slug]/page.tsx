import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PostListItem } from '@/components/blog/post-card';
import { ArticleLayout } from '@/components/page/article';
import { JsonLd } from '@/components/page/json-ld';
import { CommunityJoin } from '@/components/page/community-join';
import { FollowAlong } from '@/components/page/social-reach';
import { publishingOsCovers } from '@/content/publishing-os';
import { getAllPosts } from '@/lib/articles';
import { issueNumber, relatedPosts, worldFor } from '@/lib/blog';
import { pageMetadata } from '@/lib/seo';
import { absoluteUrl, site } from '@/lib/site';

/** Articles published later (admin, MCP) render on demand, then stay cached until they change. */
export const dynamicParams = true;
export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getAllPosts()).map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = (await getAllPosts()).find((p) => p.slug === slug);
  if (!post) return {};
  const cover =
    publishingOsCovers[post.slug] ??
    (post.cover
      ? {
          src: post.cover.url,
          width: post.cover.width ?? 1200,
          height: post.cover.height ?? 630,
          alt: post.cover.alt ?? post.title,
        }
      : undefined);
  return {
    ...pageMetadata({ title: post.title, description: post.summary, path: `/blog/${post.slug}` }),
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.summary,
      url: `/blog/${post.slug}`,
      publishedTime: post.publishedAt,
      authors: [site.name],
      tags: post.tags,
      ...(cover && {
        images: [{ url: cover.src, width: cover.width, height: cover.height, alt: cover.alt }],
      }),
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const all = await getAllPosts();
  const index = all.findIndex((p) => p.slug === slug);
  const post = all[index];
  if (!post) notFound();
  const newer = all[index - 1];
  const older = all[index + 1];
  const related = relatedPosts(post, 3, all);
  const url = absoluteUrl(`/blog/${post.slug}`);

  return (
    <main id="main">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.summary,
          datePublished: post.publishedAt,
          dateModified: post.updatedAt ?? post.publishedAt,
          articleSection: post.category,
          keywords: post.tags?.join(', '),
          author: { '@type': 'Person', name: site.name, url: absoluteUrl('/about') },
          mainEntityOfPage: url,
        }}
      />
      <ArticleLayout
        entry={post}
        eyebrow={post.category}
        kicker={`Nº ${issueNumber(post.slug, all)}`}
        tone={worldFor(post)}
        url={url}
        crumbs={[
          { label: 'Blog', href: '/blog' },
          { label: post.title, href: `/blog/${post.slug}` },
        ]}
        after={
          <>
            <FollowAlong />
            <CommunityJoin className="mt-6" />
          </>
        }
        prev={older && { href: `/blog/${older.slug}`, title: older.title }}
        next={newer && { href: `/blog/${newer.slug}`, title: newer.title }}
        related={
          related.length > 0 && (
            <section aria-labelledby="related-title" className="border-ink/10 mt-20 border-t pt-12">
              <p className="text-ink-soft text-sm font-medium">Keep reading</p>
              <h2
                id="related-title"
                className="mt-2 text-2xl font-medium tracking-[-0.03em] md:text-4xl"
              >
                More from the notebook.
              </h2>
              <ol className="border-ink/10 mt-8 border-b">
                {related.map((p) => (
                  <li key={p.slug}>
                    <PostListItem post={p} />
                  </li>
                ))}
              </ol>
            </section>
          )
        }
        backHref="/blog"
        backLabel="All notes"
      />
    </main>
  );
}
