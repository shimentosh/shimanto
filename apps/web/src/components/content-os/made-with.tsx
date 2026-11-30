'use client';

/* eslint-disable @next/next/no-img-element -- platform thumbnails, already web-sized */
import { Icon, cn } from '@shimanto/ui';
import { useEffect, useRef, useState } from 'react';
import type { ContentOsCopy, ContentOsLocale } from '@/content/content-os';
import {
  BN_INSPIRATION,
  INSPIRATION,
  bnInspirationThumb,
  inspirationThumb,
} from '@/content/content-os/inspiration';
import { MADE, type MadeItem } from '@/content/content-os/made';
import { SocialIcon } from '@/components/page/social-icon';

type Copy = ContentOsCopy['made'];
type Platform = MadeItem['platform'];

/** One tile on the wall, whichever list it came from. */
interface Tile {
  key: string;
  /** Made with Content OS (true) or another creator's reel shown as inspiration. */
  ours: boolean;
  platform: Platform;
  image: string;
  title: string;
  /** Under the title: the channel, or the credit for another creator's reel. */
  line: string;
  tag: string;
  stat?: string;
  /** The player's address (the platform's own embed) and the page on the platform. */
  embed: string;
  link: string;
  shape: 'tall' | 'wide';
}

const youtube = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;

function tiles(copy: Copy, lang: ContentOsLocale): Tile[] {
  const made = MADE.map((item): Tile => {
    const base = {
      ours: true,
      platform: item.platform,
      title: item.title,
      line: item.channel ?? item.platform,
      tag: copy.uses[item.use],
      stat: item.stat,
    };
    if (item.platform === 'YouTube') {
      return {
        ...base,
        key: item.id,
        image: `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`,
        embed: youtube(item.id),
        link: `https://www.youtube.com/watch?v=${item.id}`,
        shape: item.short ? 'tall' : 'wide',
      };
    }
    return {
      ...base,
      key: item.url,
      image: item.thumb,
      embed:
        item.platform === 'Facebook'
          ? `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(item.url)}&show_text=false&autoplay=true`
          : item.url,
      link: item.url,
      shape: item.wide ? 'wide' : 'tall',
    };
  });
  const viral = INSPIRATION.map((reel): Tile => ({
    key: reel.id,
    ours: false,
    platform: 'Instagram',
    image: inspirationThumb(reel.id),
    title: copy.by.replace('{name}', reel.by),
    line: copy.viral,
    tag: copy.viral,
    embed: `https://www.instagram.com/p/${reel.id}/embed/`,
    link: `https://www.instagram.com/p/${reel.id}/`,
    shape: 'tall',
  }));
  // The Bangla page leads its viral reels with Bangla pages' own.
  const bangla =
    lang === 'bn'
      ? BN_INSPIRATION.map((reel): Tile => {
          const link = `https://www.facebook.com/reel/${reel.id}`;
          return {
            key: reel.id,
            ours: false,
            platform: 'Facebook',
            image: bnInspirationThumb(reel.id),
            title: copy.by.replace('{name}', reel.by),
            line: copy.viral,
            tag: copy.viral,
            stat: reel.stat,
            embed: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(link)}&show_text=false&autoplay=true`,
            link,
            shape: reel.wide ? 'wide' : 'tall',
          };
        })
      : [];
  return [...made, ...bangla, ...viral];
}

/** The player: the platform's own embed in a dialog over the page. */
function Player({ tile, copy, onClose }: { tile: Tile; copy: Copy; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    close.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);
  // Instagram's embed is a whole post (header, picture, likes): give it a phone-sized white sheet.
  const insta = tile.platform === 'Instagram';
  return (
    <div
      className="fixed inset-0 z-[90] grid place-items-center bg-black/85 p-3 backdrop-blur-sm motion-safe:animate-[fade-in_0.2s_ease-out_both] sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={tile.title}
        onClick={(event) => event.stopPropagation()}
        className={cn(
          'relative flex max-h-full w-full flex-col',
          insta ? 'max-w-[420px]' : tile.shape === 'wide' ? 'max-w-[1000px]' : 'max-w-[400px]',
        )}
      >
        <div className="mb-3 flex items-center gap-3 text-[#F3EFE4]">
          <SocialIcon platform={tile.platform} className="size-7 shrink-0 rounded-full" />
          <p className="min-w-0 flex-1 truncate text-[15px] font-medium">{tile.title}</p>
          <a
            href={tile.link}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink-soft hidden shrink-0 items-center gap-1.5 text-sm hover:text-[#F3EFE4] sm:inline-flex"
          >
            {copy.open.replace('{platform}', tile.platform)}
            <Icon name="external" className="size-3.5" />
          </a>
          <button
            ref={close}
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full ring-1 ring-white/20 hover:bg-white/10"
          >
            <Icon name="x" className="size-4" />
          </button>
        </div>
        <div
          className={cn(
            'overflow-hidden rounded-[20px] bg-black ring-1 ring-white/15',
            insta
              ? 'h-[min(78dvh,720px)] bg-white'
              : tile.shape === 'wide'
                ? 'aspect-video'
                : 'aspect-[9/16] max-h-[78dvh]',
          )}
        >
          <iframe
            src={tile.embed}
            title={tile.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="size-full border-0"
          />
        </div>
      </div>
    </div>
  );
}

const STEP = 8;

/**
 * The wall: videos made with Content OS and other creators' reels in one tidy grid of same-shaped
 * cards. A card is only a picture until it is tapped; then the platform's own player opens over the
 * page. Each card says whether it was made with Content OS or whose reel it is.
 */
export function MadeWith({ copy, lang }: { copy: Copy; lang: ContentOsLocale }) {
  const all = tiles(copy, lang);
  const [filter, setFilter] = useState<'all' | 'ours' | 'viral'>('all');
  const [count, setCount] = useState(STEP);
  const [open, setOpen] = useState<Tile | null>(null);
  const shown = all.filter(
    (tile) => filter === 'all' || (filter === 'ours' ? tile.ours : !tile.ours),
  );
  const chips = [
    { key: 'all' as const, label: copy.all, n: all.length },
    { key: 'ours' as const, label: copy.madeWith, n: all.filter((t) => t.ours).length },
    { key: 'viral' as const, label: copy.viral, n: all.filter((t) => !t.ours).length },
  ].filter((chip) => chip.n > 0);
  return (
    <div>
      {chips.length > 2 && (
        <div className="flex flex-wrap gap-2">
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => {
                setFilter(chip.key);
                setCount(STEP);
              }}
              aria-pressed={filter === chip.key}
              className={cn(
                'rounded-pill cursor-pointer px-4 py-2 text-sm font-medium ring-1 transition-colors',
                filter === chip.key
                  ? 'bg-[#F3EFE4] text-[#0E0F0C] ring-transparent'
                  : 'text-ink-soft ring-white/15 hover:text-[#F3EFE4]',
              )}
            >
              {chip.label}
              <span className="ml-1.5 opacity-60">{chip.n}</span>
            </button>
          ))}
        </div>
      )}
      <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
        {shown.slice(0, count).map((tile) => (
          <li key={tile.key}>
            <button
              type="button"
              onClick={() => setOpen(tile)}
              aria-label={`${copy.play}: ${tile.title}`}
              className="group rounded-card relative block aspect-[4/5] w-full cursor-pointer overflow-hidden bg-black text-left ring-1 ring-white/10 transition hover:ring-white/30"
            >
              {/* A wide video sits in the middle of the tile over a blurred copy of itself */}
              {tile.shape === 'wide' && (
                <img
                  src={tile.image}
                  alt=""
                  loading="lazy"
                  aria-hidden="true"
                  className="absolute inset-0 size-full scale-125 object-cover opacity-60 blur-xl"
                />
              )}
              <img
                src={tile.image}
                alt=""
                loading="lazy"
                decoding="async"
                className={cn(
                  'absolute transition-transform duration-500 group-hover:scale-[1.04]',
                  tile.shape === 'wide'
                    ? 'inset-x-0 top-1/2 aspect-video w-full -translate-y-[58%] object-cover'
                    : 'inset-0 size-full object-cover',
                )}
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-black/35"
              />
              <span className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                <SocialIcon platform={tile.platform} className="size-6 rounded-full shadow-lg" />
                {tile.ours && (
                  <span className="rounded-pill bg-build px-2 py-0.5 text-[11px] font-semibold text-[#0E0F0C]">
                    {copy.madeWith}
                  </span>
                )}
              </span>
              <span
                aria-hidden="true"
                className="absolute top-1/2 left-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-[#0E0F0C] opacity-90 shadow-xl transition duration-300 group-hover:scale-110 group-hover:opacity-100"
              >
                <Icon name="play" className="size-5 translate-x-0.5" />
              </span>
              <span className="absolute inset-x-0 bottom-0 p-3">
                <span className="line-clamp-2 block text-[14px] leading-snug font-medium text-white">
                  {tile.title}
                </span>
                <span className="mt-1 flex items-center gap-1.5 text-xs text-white/70">
                  <span className="truncate">{tile.ours ? tile.line : tile.tag}</span>
                  {tile.ours && <span className="shrink-0">· {tile.tag}</span>}
                  {tile.stat && (
                    <span className="text-build shrink-0 font-semibold">· {tile.stat}</span>
                  )}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {count < shown.length && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => setCount((n) => n + STEP)}
            className="rounded-pill text-ink-soft cursor-pointer px-5 py-2.5 text-sm font-medium ring-1 ring-white/15 hover:text-[#F3EFE4]"
          >
            {copy.more} · {shown.length - count}
          </button>
        </div>
      )}
      {open && <Player tile={open} copy={copy} onClose={() => setOpen(null)} />}
    </div>
  );
}
