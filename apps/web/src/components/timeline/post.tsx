import type { PublicUpdatePart } from '@shimanto/types';
import { Icon, cn } from '@shimanto/ui';
import Image from 'next/image';
import Link from 'next/link';
import { site } from '@/lib/site';
import { KIND_LABEL, type TimelineEntry, type TimelinePicture } from '@/lib/timeline-kinds';
import { Avatar, Verified, shortDate } from './meta';
import { ShareButton } from './share-button';

/** Text as written: line breaks kept, web addresses as links. */
export function PostText({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/(https?:\/\/[^\s)]+)/g);
  return (
    <p className={cn('text-[15px] leading-[1.5] break-words whitespace-pre-wrap', className)}>
      {parts.map((part, i) =>
        /^https?:\/\//.test(part) ? (
          <a
            key={i}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="decoration-build font-medium underline decoration-2 underline-offset-2"
          >
            {part.replace(/^https?:\/\/(www\.)?/, '')}
          </a>
        ) : (
          part
        ),
      )}
    </p>
  );
}

export function Picture({ picture, className }: { picture: TimelinePicture; className?: string }) {
  return (
    <div
      className={cn(
        'border-ink/10 bg-ink/5 relative mt-3 overflow-hidden rounded-2xl border',
        className,
      )}
    >
      <Image
        src={picture.src}
        alt={picture.alt}
        width={picture.width}
        height={picture.height}
        sizes="(min-width: 1024px) 560px, 100vw"
        unoptimized={picture.remote}
        className="aspect-[16/9] h-auto w-full object-cover"
      />
    </div>
  );
}

function LinkCard({ link }: { link: { href: string; label: string } }) {
  const external = /^https?:\/\//.test(link.href);
  return (
    <a
      href={link.href}
      {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
      className="border-ink/10 hover:bg-ink/[0.03] mt-3 flex items-center gap-3 rounded-2xl border p-3 transition-colors"
    >
      <span className="bg-ink/5 grid size-11 shrink-0 place-items-center rounded-xl">
        <Icon name={external ? 'external' : 'arrowRight'} className="size-5" />
      </span>
      <span className="min-w-0">
        <span className="block truncate font-medium">{link.label}</span>
        <span className="text-ink-soft block truncate text-sm">
          {link.href.replace(/^https?:\/\/(www\.)?/, '')}
        </span>
      </span>
    </a>
  );
}

/** Name, check, what it is and the date: the line on top of every post. */
export function PostHead({ kind, date, href }: { kind?: string; date: string; href: string }) {
  return (
    <p className="text-ink-soft flex min-w-0 items-center gap-1 text-[15px]">
      <span className="text-ink truncate font-semibold">{site.name}</span>
      <Verified />
      {kind && <span className="truncate">· {kind}</span>}
      <span aria-hidden="true">·</span>
      <Link href={href} className="shrink-0 hover:underline">
        <time dateTime={date}>{shortDate(date)}</time>
      </Link>
    </p>
  );
}

/** One reply in a thread, joined to the post above it by a line. */
export function ThreadPart({ part, last }: { part: PublicUpdatePart; last?: boolean }) {
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <Avatar />
        {!last && <span aria-hidden="true" className="bg-ink/15 mt-1 w-0.5 flex-1" />}
      </div>
      <div className="min-w-0 flex-1 pb-4">
        <PostHead date={part.publishedAt} href={`/posts/${part.id}`} />
        <PostText text={part.body} className="mt-0.5" />
        {part.image && (
          <Picture
            picture={{
              src: part.image.url,
              alt: part.image.alt ?? '',
              width: part.image.width ?? 1200,
              height: part.image.height ?? 675,
              remote: true,
            }}
          />
        )}
        {part.link && <LinkCard link={{ href: part.link, label: part.linkLabel || part.link }} />}
      </div>
    </div>
  );
}

/**
 * One entry on the timeline, laid out like a post on X: picture, name, date, the words, a card,
 * and a share button. Threads show their first reply and how many more there are.
 */
export function TimelinePost({ entry }: { entry: TimelineEntry }) {
  const thread = entry.thread ?? [];
  const label = entry.kind === 'update' ? undefined : KIND_LABEL[entry.kind];
  return (
    <article className="border-ink/10 hover:bg-ink/[0.015] relative border-b px-4 pt-3 transition-colors">
      {entry.pinned && (
        <p className="text-ink-soft mb-1 ml-[52px] flex items-center gap-1.5 text-[13px] font-semibold">
          <Icon name="paperclip" className="size-3.5" />
          Pinned
        </p>
      )}
      <div className="flex gap-3">
        <div className="flex flex-col items-center">
          <Avatar />
          {thread.length > 0 && <span aria-hidden="true" className="bg-ink/15 mt-1 w-0.5 flex-1" />}
        </div>
        <div className="min-w-0 flex-1 pb-3">
          <PostHead kind={label} date={entry.date} href={entry.href} />
          {entry.title ? (
            <Link href={entry.href} className="mt-0.5 block">
              <span className="block text-[17px] leading-snug font-semibold tracking-[-0.01em] hover:underline">
                {entry.title}
              </span>
              <PostText text={entry.text} className="text-ink-soft mt-1" />
            </Link>
          ) : (
            <PostText text={entry.text} className="mt-0.5" />
          )}
          {entry.picture && (
            <Link href={entry.href} tabIndex={-1} aria-hidden="true" className="block">
              <Picture picture={entry.picture} />
            </Link>
          )}
          {entry.link && <LinkCard link={entry.link} />}
          {entry.meta && (
            <p className="text-ink-soft mt-2 flex items-center gap-1.5 text-[13px]">
              <span className="bg-build size-1.5 rounded-full" aria-hidden="true" />
              {entry.meta}
            </p>
          )}
          {thread.length === 0 && <Actions entry={entry} />}
        </div>
      </div>
      {thread.length > 0 && (
        <>
          <ThreadPart part={thread[0]!} last />
          <div className="-mt-2 ml-[52px] pb-3">
            {thread.length > 1 && (
              <Link
                href={entry.href}
                className="decoration-build mb-2 inline-block text-[15px] font-medium underline decoration-2 underline-offset-4"
              >
                Show this thread · {thread.length - 1} more
              </Link>
            )}
            <Actions entry={entry} />
          </div>
        </>
      )}
    </article>
  );
}

function Actions({ entry }: { entry: TimelineEntry }) {
  return (
    <div className="text-ink-soft mt-3 flex items-center gap-6 text-sm">
      <Link
        href={entry.href}
        className="hover:text-ink hover:bg-ink/5 rounded-pill -m-2 inline-flex items-center gap-1.5 p-2 transition-colors"
      >
        <Icon name="arrowRight" className="size-[18px]" />
        {entry.kind === 'update' ? 'Open' : 'Read'}
        <span className="sr-only">: {entry.title ?? entry.text.slice(0, 60)}</span>
      </Link>
      <ShareButton href={entry.href} title={entry.title ?? `${site.name} on ${site.domain}`} />
    </div>
  );
}
