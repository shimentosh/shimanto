'use client';

/* eslint-disable @next/next/no-img-element -- platform thumbnails, already web-sized */
import { Icon, cn } from '@shimanto/ui';
import { useState } from 'react';
import type { ContentOsCopy } from '@/content/content-os';
import { MADE, type MadeItem, type MadeUse } from '@/content/content-os/made';
import { SocialIcon } from '@/components/page/social-icon';

type Copy = ContentOsCopy['made'];

const vertical = (item: MadeItem) =>
  item.platform === 'YouTube' ? item.short === true : item.wide !== true;

function Card({ item, copy }: { item: MadeItem; copy: Copy }) {
  const [playing, setPlaying] = useState(false);
  const tall = vertical(item);
  const image =
    item.platform === 'YouTube' ? `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg` : item.thumb;
  const picture = (
    <>
      <img
        src={image}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25"
      />
      <span className="absolute top-3 left-3 flex items-center gap-2">
        <SocialIcon platform={item.platform} className="size-7 rounded-full shadow-lg" />
        <span className="rounded-pill bg-black/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
          {copy.uses[item.use]}
        </span>
      </span>
      {item.stat && (
        <span className="rounded-pill bg-build absolute top-3 right-3 px-2.5 py-1 text-xs font-semibold text-[#0E0F0C]">
          {item.stat}
        </span>
      )}
      <span
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-[#0E0F0C] shadow-xl transition-transform duration-300 group-hover:scale-110"
      >
        <Icon name="play" className="size-6 translate-x-0.5" />
      </span>
    </>
  );
  return (
    <li className="rounded-card mb-4 break-inside-avoid overflow-hidden bg-white/[0.03] ring-1 ring-white/10">
      <div className={cn('group relative bg-black', tall ? 'aspect-[9/16]' : 'aspect-video')}>
        {item.platform === 'YouTube' ? (
          playing ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${item.id}?autoplay=1&rel=0`}
              title={item.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 size-full"
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="absolute inset-0 size-full cursor-pointer"
              aria-label={`${copy.play}: ${item.title}`}
            >
              {picture}
            </button>
          )
        ) : item.platform === 'Facebook' && playing ? (
          <iframe
            src={`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(item.url)}&show_text=false&autoplay=true`}
            title={item.title}
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            allowFullScreen
            className="absolute inset-0 size-full border-0"
          />
        ) : item.platform === 'Facebook' ? (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="absolute inset-0 size-full cursor-pointer"
            aria-label={`${copy.play}: ${item.title}`}
          >
            {picture}
          </button>
        ) : (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute inset-0 block"
            aria-label={`${copy.open.replace('{platform}', item.platform)}: ${item.title}`}
          >
            {picture}
          </a>
        )}
      </div>
      <div className="p-4">
        <h3 className="line-clamp-2 text-[16px] leading-snug font-medium tracking-[-0.01em]">
          {item.title}
        </h3>
        <p className="text-ink-soft mt-1 flex items-center gap-1.5 text-sm">
          <span className="truncate">{item.channel ?? item.platform}</span>
          {item.platform !== 'YouTube' && (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={copy.open.replace('{platform}', item.platform)}
              className="shrink-0 hover:text-[#F3EFE4]"
            >
              <Icon name="external" className="size-3.5" />
            </a>
          )}
        </p>
      </div>
    </li>
  );
}

/**
 * Made with Content OS: real videos from buyers' pages and channels, filtered by what they used
 * the system for. YouTube plays here on click; other platforms open in a new tab.
 */
export function MadeWith({ copy }: { copy: Copy }) {
  const uses = [...new Set(MADE.map((item) => item.use))];
  const [use, setUse] = useState<MadeUse | 'all'>('all');
  const shown = MADE.filter((item) => use === 'all' || item.use === use);
  return (
    <div>
      {uses.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {(['all', ...uses] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setUse(key)}
              aria-pressed={use === key}
              className={cn(
                'rounded-pill cursor-pointer px-4 py-2 text-sm font-medium ring-1 transition-colors',
                use === key
                  ? 'bg-[#F3EFE4] text-[#0E0F0C] ring-transparent'
                  : 'text-ink-soft ring-white/15 hover:text-[#F3EFE4]',
              )}
            >
              {key === 'all' ? copy.all : copy.uses[key]}
              <span className="ml-1.5 opacity-60">
                {key === 'all' ? MADE.length : MADE.filter((item) => item.use === key).length}
              </span>
            </button>
          ))}
        </div>
      )}
      <ul className="mt-6 columns-1 gap-4 sm:columns-2 lg:columns-3">
        {shown.map((item) => (
          <Card key={item.platform === 'YouTube' ? item.id : item.url} item={item} copy={copy} />
        ))}
      </ul>
    </div>
  );
}
