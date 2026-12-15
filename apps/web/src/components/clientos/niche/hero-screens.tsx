import { Icon, cn } from '@shimanto/ui';
import type { ReactNode } from 'react';

/**
 * The drawn screens under two niche pages' heroes, where no screenshot shows the niche's work:
 * a link-building order delivered link by link (the client labels are `@domain/status`'s), and
 * a video order with its deliveries and revisions. In English with dollars, the way an agency's
 * clients see them, in ClientOS's dark theme and status colours. Example data, decorative: the page's words say the same.
 */

const tone = {
  green: 'bg-[#5fbf86]/[0.14] text-[#7fd4a1]',
  amber: 'bg-[#e8b44f]/[0.14] text-[#f0c870]',
  blue: 'bg-[#6fa3c7]/[0.16] text-[#9cc3de]',
  grey: 'bg-white/[0.07] text-zinc-300',
  red: 'bg-[#f07070]/[0.14] text-[#f59a9a]',
} as const;

function Chip({ t, children }: { t: keyof typeof tone; children: ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] leading-none font-semibold whitespace-nowrap md:text-xs',
        tone[t],
      )}
    >
      {children}
    </span>
  );
}

/* ───── A link-building order, link by link ───── */

const LINKS: Array<{
  n: number;
  site: string;
  anchor: string;
  status: string;
  t: keyof typeof tone;
}> = [
  { n: 1, site: 'DR 61 · Business', anchor: 'crm for small teams', status: 'Live', t: 'green' },
  { n: 2, site: 'DR 52 · Tech', anchor: 'best crm software', status: 'Live', t: 'green' },
  {
    n: 3,
    site: 'DR 48 · Tech',
    anchor: 'sales pipeline tool',
    status: 'Site needs approval',
    t: 'amber',
  },
  {
    n: 4,
    site: 'DR 44 · Marketing',
    anchor: 'crm comparison',
    status: 'Draft needs review',
    t: 'amber',
  },
  {
    n: 5,
    site: 'DR 57 · SaaS',
    anchor: 'customer database',
    status: 'With the publisher',
    t: 'blue',
  },
  {
    n: 6,
    site: 'Finding your site',
    anchor: 'lead tracking app',
    status: 'Being written',
    t: 'grey',
  },
];

export function LinksScreen() {
  return (
    <div aria-hidden="true" className="bg-[#0f0f12] select-none">
      <div className="flex flex-wrap items-center gap-3 border-b border-white/[0.07] px-4 py-3 md:px-6 md:py-4">
        <span>
          <span className="block text-[17px] font-semibold text-white md:text-xl">
            Guest posts × 10
          </span>
          <span className="block text-xs text-zinc-500">ORD-482913 · Northwind Labs · $1,500</span>
        </span>
        <span className="ml-auto flex flex-wrap gap-1.5">
          <Chip t="green">Live 6</Chip>
          <Chip t="amber">Waiting on you 2</Chip>
          <Chip t="blue">In progress 2</Chip>
        </span>
      </div>
      {/* Ten links as one bar: six live, two with the client, two with the team */}
      <div className="flex gap-1 px-4 pt-4 md:px-6">
        {Array.from({ length: 10 }, (_, i) => (
          <span
            key={i}
            className={cn(
              'h-1.5 flex-1 rounded-full',
              i < 6 ? 'bg-[#5fbf86]' : i < 8 ? 'bg-[#e8b44f]' : 'bg-[#6fa3c7]',
            )}
          />
        ))}
      </div>
      <ul className="grid gap-1.5 p-3 md:p-5">
        <li className="hidden grid-cols-[28px_minmax(0,1fr)_minmax(0,1fr)_auto] gap-3 px-3 text-[11px] font-semibold tracking-wide text-zinc-500 uppercase sm:grid">
          <span>#</span>
          <span>Site</span>
          <span>Anchor</span>
          <span>Status</span>
        </li>
        {LINKS.map((link) => (
          <li
            key={link.n}
            className="grid grid-cols-[22px_minmax(0,1fr)_auto] items-center gap-3 rounded-[10px] bg-white/[0.03] px-3 py-2.5 ring-1 ring-white/[0.06] sm:grid-cols-[28px_minmax(0,1fr)_minmax(0,1fr)_auto]"
          >
            <span className="text-xs text-zinc-500 tabular-nums">{link.n}</span>
            <span className="truncate text-[13px] font-medium text-zinc-100">{link.site}</span>
            <span className="niche-latin hidden truncate text-[13px] text-zinc-400 sm:block">
              {link.anchor}
            </span>
            <Chip t={link.t}>{link.status}</Chip>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ───── A video order: deliveries and revisions on one timeline ───── */

export function VideoScreen() {
  return (
    <div aria-hidden="true" className="grid bg-[#0f0f12] select-none md:grid-cols-[1.15fr_1fr]">
      <div className="border-b border-white/[0.07] p-4 md:border-r md:border-b-0 md:p-6">
        <div className="flex items-start justify-between gap-3">
          <span>
            <span className="block text-[17px] font-semibold text-white md:text-xl">
              Reel pack · March
            </span>
            <span className="block text-xs text-zinc-500">
              ORD-730214 · Harbor & Pine · $360/mo
            </span>
          </span>
          <Chip t="green">Approved</Chip>
        </div>
        {/* The cut, as a player frame with a scrubber */}
        <div className="relative mt-4 grid aspect-video place-items-center overflow-hidden rounded-[12px] bg-gradient-to-br from-[#1d2b4f] via-[#3b1f5c] to-[#0f3b3a] ring-1 ring-white/10">
          <span className="grid size-12 place-items-center rounded-full bg-white/90 text-[#0b0c0e] md:size-14">
            <Icon name="play" className="size-5 md:size-6" />
          </span>
          <span className="absolute inset-x-3 bottom-3 flex items-center gap-2">
            <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
              <span className="block h-full w-[58%] rounded-full bg-white" />
            </span>
            <span className="niche-latin text-[11px] font-medium text-white/85">0:42 / 1:12</span>
          </span>
        </div>
        <ul className="mt-3 hidden gap-1.5 md:grid">
          {[
            { name: 'reel-03-final.mp4', size: '412 MB' },
            { name: 'reel-03-vertical.mp4', size: '388 MB' },
          ].map((file) => (
            <li
              key={file.name}
              className="flex items-center gap-2 rounded-[10px] bg-white/[0.03] px-3 py-2 ring-1 ring-white/[0.06]"
            >
              <Icon name="video" className="size-4 shrink-0 text-[#9cc3de]" />
              <span className="min-w-0 flex-1 truncate text-[13px] text-zinc-100">{file.name}</span>
              <span className="text-xs text-zinc-500">{file.size}</span>
              <Icon name="download" className="size-3.5 shrink-0 text-zinc-500" />
            </li>
          ))}
        </ul>
      </div>
      <ol className="grid content-start gap-2 p-4 md:p-6">
        <li className="mb-1 text-[11px] font-semibold tracking-wide text-zinc-500 uppercase">
          Deliveries
        </li>
        {[
          { label: 'Delivery #1', note: 'First cut, 1:20', chip: 'Revision', t: 'amber' as const },
          {
            label: 'Client note',
            note: 'At 0:42, make the logo bigger and cut the intro by 5 seconds',
            chip: 'Lena',
            t: 'grey' as const,
          },
          {
            label: 'Delivery #2',
            note: 'Shorter intro, 1:12',
            chip: 'Revision',
            t: 'amber' as const,
          },
          {
            label: 'Delivery #3',
            note: 'Final, both sizes',
            chip: 'Approved',
            t: 'green' as const,
          },
        ].map((step, i) => (
          <li
            key={step.label}
            className={cn(
              'rounded-[12px] px-3 py-2.5 ring-1',
              i === 3
                ? 'bg-[#5fbf86]/[0.08] ring-[#5fbf86]/30'
                : 'bg-white/[0.03] ring-white/[0.06]',
            )}
          >
            <span className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-zinc-100">{step.label}</span>
              <Chip t={step.t}>{step.chip}</Chip>
            </span>
            <span className="mt-1 block text-xs leading-snug text-zinc-400">{step.note}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
