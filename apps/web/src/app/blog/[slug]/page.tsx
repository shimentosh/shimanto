import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PostFollow } from '@/components/blog/post-follow';
import { PostRow } from '@/components/blog/post-row';
import { FeedHeading, FeedPicture } from '@/components/feed/feed';
import { ArticleLayout } from '@/components/page/article';
import { JsonLd } from '@/components/page/json-ld';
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
  const local = publishingOsCovers[post.slug];

  return (
    <>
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
        source="blog-post-rail"
        crumbs={[
          { label: 'Blog', href: '/blog' },
          { label: post.title, href: `/blog/${post.slug}` },
        ]}
        cover={
          local ? (
            <FeedPicture src={local.src} alt={local.alt} />
          ) : post.cover ? (
            <FeedPicture src={post.cover.url} alt={post.cover.alt ?? ''} remote />
          ) : undefined
        }
        after={<PostFollow />}
        prev={older && { href: `/blog/${older.slug}`, title: older.title }}
        next={newer && { href: `/blog/${newer.slug}`, title: newer.title }}
        related={
          related.length > 0 && (
            <section aria-labelledby="related-title">
              <FeedHeading id="related-title">More from the notebook</FeedHeading>
              <ol>
                {related.map((p) => (
                  <li key={p.slug}>
                    <PostRow post={p} />
                  </li>
                ))}
              </ol>
            </section>
          )
        }
        backHref="/blog"
        backLabel="All notes"
      />
    </>
  );
}
