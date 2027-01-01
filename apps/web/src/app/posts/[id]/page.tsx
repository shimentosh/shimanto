import type { PublicUpdate } from '@shimanto/types';
import { Icon } from '@shimanto/ui';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/page/json-ld';
import { Avatar, Verified, shortDate } from '@/components/timeline/meta';
import { Picture, PostText, ThreadPart } from '@/components/timeline/post';
import { ShareButton } from '@/components/timeline/share-button';
import { pageMetadata } from '@/lib/seo';
import { absoluteUrl, site } from '@/lib/site';
import { getUpdate, getUpdates } from '@/lib/updates';

export const dynamicParams = true;
export const revalidate = 300;

export async function generateStaticParams() {
  const updates = await getUpdates();
  return updates.map((u) => ({ id: u.id }));
}

type Props = { params: Promise<{ id: string }> };

/** The first line of a post, cut to a title's length. */
function titleOf(body: string) {
  const line = body.split('\n')[0]?.trim() ?? '';
  return line.length > 70 ? `${line.slice(0, 67).trimEnd()}…` : line || 'Post';
}

const pictureOf = (u: Pick<PublicUpdate, 'image'>) =>
  u.image
    ? {
        src: u.image.url,
        alt: u.image.alt ?? '',
        width: u.image.width ?? 1200,
        height: u.image.height ?? 675,
        remote: true,
      }
    : undefined;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const update = await getUpdate(id);
  if (!update) return { title: 'Post not found', robots: { index: false } };
  const image = update.image ?? update.thread.find((p) => p.image)?.image;
  return pageMetadata({
    title: `${site.name}: ${titleOf(update.body)}`,
    description: update.body.replace(/\s+/g, ' ').slice(0, 200),
    path: `/posts/${update.id}`,
    image: image
      ? {
          url: image.url,
          width: image.width ?? undefined,
          height: image.height ?? undefined,
          alt: image.alt ?? undefined,
        }
      : undefined,
  });
}

/** One post and its thread, on its own page like a post on X. */
export default async function PostPage({ params }: Props) {
  const { id } = await params;
  const update = await getUpdate(id);
  if (!update) notFound();
  const picture = pictureOf(update);
  const path = `/posts/${update.id}`;
  const full = new Date(update.publishedAt).toLocaleString('en-GB', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Dhaka',
  });

  return (
    <main id="main" className="flex justify-center pt-16 lg:justify-start lg:pt-0">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'SocialMediaPosting',
          headline: titleOf(update.body),
          articleBody: [update.body, ...update.thread.map((p) => p.body)].join('\n\n'),
          datePublished: update.publishedAt,
          url: absoluteUrl(path),
          author: { '@type': 'Person', name: site.name, url: absoluteUrl('/') },
          ...(update.image && { image: update.image.url }),
        }}
      />
      <article className="bg-canvas border-ink/10 min-h-dvh w-full max-w-[640px] min-w-0 sm:border-x">
        <div className="bg-canvas/85 border-ink/10 sticky top-16 z-20 flex h-14 items-center gap-6 border-b px-2 backdrop-blur-xl lg:top-0">
          <Link
            href="/#timeline"
            aria-label="Back to the timeline"
            className="hover:bg-ink/[0.06] grid size-10 place-items-center rounded-full transition-colors"
          >
            <Icon name="arrowLeft" className="size-5" />
          </Link>
          <h1 className="text-[20px] font-extrabold">{update.thread.length ? 'Thread' : 'Post'}</h1>
        </div>

        <div className="px-4 pt-3">
          <div className="flex items-center gap-3">
            <Avatar size={44} />
            <p className="min-w-0">
              <span className="flex items-center gap-1 font-bold">
                {site.name} <Verified />
              </span>
              <span className="text-ink-soft block text-[15px]">shimanto.xyz</span>
            </p>
          </div>
          <PostText text={update.body} className="mt-3 text-[17px] sm:text-[19px]" />
          {picture && <Picture picture={picture} />}
          {update.link && (
            <a
              href={update.link}
              target="_blank"
              rel="noopener noreferrer"
              className="border-ink/10 hover:bg-ink/[0.03] mt-3 flex items-center gap-3 rounded-2xl border p-3 transition-colors"
            >
              <span className="bg-ink/5 grid size-11 shrink-0 place-items-center rounded-xl">
                <Icon name="external" className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-medium">
                  {update.linkLabel || update.link}
                </span>
                <span className="text-ink-soft block truncate text-sm">
                  {update.link.replace(/^https?:\/\/(www\.)?/, '')}
                </span>
              </span>
            </a>
          )}
          <p className="text-ink-soft border-ink/10 mt-4 border-b pb-4 text-[15px]">
            <time dateTime={update.publishedAt}>
              {full} · {shortDate(update.publishedAt)}
            </time>
          </p>
          <div className="border-ink/10 flex items-center justify-end border-b py-1">
            <ShareButton href={path} title={titleOf(update.body)} />
          </div>
        </div>

        {update.thread.length > 0 && (
          <div className="px-4 pt-4">
            {update.thread.map((part, i) => (
              <div key={part.id} id={part.id} className="scroll-mt-32">
                <ThreadPart part={part} last={i === update.thread.length - 1} />
              </div>
            ))}
          </div>
        )}

        <div className="border-ink/10 border-t px-4 py-6 text-center">
          <Link
            href="/#timeline"
            className="bg-ink text-canvas rounded-pill inline-flex h-10 items-center px-5 text-[15px] font-bold"
          >
            More from {site.name}
          </Link>
        </div>
      </article>
    </main>
  );
}
