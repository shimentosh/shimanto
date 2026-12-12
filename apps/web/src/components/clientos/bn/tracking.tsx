import { Icon, type IconName, cn } from '@shimanto/ui';
import type { ReactNode } from 'react';
import { SocialIcon } from '@/components/page/social-icon';

/**
 * The Bangla ClientOS page's ad and lead tracking, as a grid of small cards in the manner of a
 * feature wall: a little screen on top (in English, as ClientOS shows it), then a title and two
 * lines in Bangla. Every card is something ClientOS's Sales side does today (Ad platforms,
 * Website forms, Leads, Tracking); Tag Manager is not among them, so it isn't here. The names,
 * counts and amounts in the screens are example data.
 */
export function TrackingGrid({
  cards,
}: {
  cards: ReadonlyArray<{ icon: IconName; title: string; body: string }>;
}) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
      {cards.map((card, i) => {
        const tone = TONES[i % TONES.length]!;
        return (
          <li
            key={card.title}
            className="flex flex-col overflow-hidden rounded-[24px] bg-white/[0.025] ring-1 ring-white/[0.09]"
          >
            <div
              aria-hidden="true"
              className="relative grid h-[150px] place-items-center overflow-hidden border-b border-white/[0.07] px-5 select-none"
              style={{
                backgroundImage: `radial-gradient(70% 90% at 50% 0%, ${tone}26, transparent 70%), radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)`,
                backgroundSize: 'auto, 14px 14px',
              }}
            >
              <div className="w-full max-w-[300px]">{SCREENS[i]}</div>
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h3 className="flex items-center gap-2.5 text-[17px] leading-snug font-semibold text-white">
                <span
                  aria-hidden="true"
                  className="grid size-8 shrink-0 place-items-center rounded-[10px]"
                  style={{ background: `${tone}22`, color: tone }}
                >
                  <Icon name={card.icon} className="size-4" />
                </span>
                {card.title}
              </h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-zinc-400">{card.body}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

const TONES = ['#1877F2', '#a78bfa', '#35f58a', '#FF4A1C', '#22d3ee', '#facc15'];

const t = 'truncate text-[12px] leading-[1.45]';

/** A white-on-dark row: a mark on the left, words, something on the right. */
function Line({ lead, text, end }: { lead: ReactNode; text: string; end?: ReactNode }) {
  return (
    <span className="flex items-center gap-2 rounded-[10px] bg-[#0c0c0d] px-2.5 py-1.5 ring-1 ring-white/10">
      {lead}
      <span className={cn(t, 'min-w-0 flex-1 text-zinc-200')}>{text}</span>
      {end}
    </span>
  );
}

function Sent({ children = 'Sent' }: { children?: ReactNode }) {
  return (
    <span className="shrink-0 rounded-full bg-[#35f58a]/15 px-1.5 text-[10px] leading-[1.7] font-semibold text-[#8ff7c1]">
      {children}
    </span>
  );
}

function GoogleMark() {
  return (
    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-white text-[11px] font-bold text-[#4285F4]">
      G
    </span>
  );
}

const SCREENS: ReactNode[] = [
  // 0. Conversions back to Meta and Google
  <span key="0" className="grid gap-1.5">
    <Line
      lead={<SocialIcon platform="Facebook" className="size-5 rounded-full" />}
      text="Lead · Jake Miller"
      end={<Sent />}
    />
    <Line
      lead={<SocialIcon platform="Facebook" className="size-5 rounded-full" />}
      text="Purchase · $1,500"
      end={<Sent />}
    />
    <Line lead={<GoogleMark />} text="ClientOS sale · offline" end={<Sent>File</Sent>} />
  </span>,

  // 1. Where each lead came from
  <span key="1" className="flex flex-wrap justify-center gap-1.5">
    {[
      ['utm_source', 'facebook'],
      ['utm_campaign', 'winter'],
      ['fbclid', '✓'],
      ['_fbp', '✓'],
      ['gclid', '✓'],
      ['landing', '/seo-audit'],
    ].map(([key, value]) => (
      <span
        key={key}
        className="inline-flex items-center gap-1 rounded-[8px] bg-[#0c0c0d] px-2 py-1 font-mono text-[11px] ring-1 ring-white/10"
      >
        <span className="text-zinc-500">{key}</span>
        <span className="text-[#c4b5fd]">{value}</span>
      </span>
    ))}
  </span>,

  // 2. A website form, straight into Leads
  <span key="2" className="flex items-center gap-2.5">
    <span className="grid flex-1 gap-1.5 rounded-[12px] bg-[#0c0c0d] p-2.5 ring-1 ring-white/10">
      <span className="h-5 rounded-[6px] bg-white/[0.06] px-2 text-[10px] leading-5 text-zinc-400">
        Jake Miller
      </span>
      <span className="h-5 rounded-[6px] bg-white/[0.06] px-2 text-[10px] leading-5 text-zinc-400">
        jake@millerroofing.com
      </span>
      <span className="h-6 rounded-[7px] bg-[#35f58a] text-center text-[11px] leading-6 font-semibold text-[#03140c]">
        Get a quote
      </span>
    </span>
    <span className="text-zinc-500">→</span>
    <span className="grid place-items-center gap-1 rounded-[12px] bg-[#0c0c0d] px-3 py-2.5 ring-1 ring-[#35f58a]/30">
      <Icon name="inbox" className="size-5 text-[#8ff7c1]" />
      <span className="text-[11px] font-semibold text-white">Leads</span>
      <span className="rounded-full bg-[#35f58a] px-1.5 text-[10px] font-bold text-[#03140c]">
        +1
      </span>
    </span>
  </span>,

  // 3. The pipeline, New to Won
  <span key="3" className="grid gap-1.5">
    {[
      ['New', 4, 'bg-[#60a5fa]'],
      ['Contacted', 3, 'bg-[#a78bfa]'],
      ['Qualified', 2, 'bg-[#22d3ee]'],
      ['Proposal', 2, 'bg-[#facc15]'],
      ['Won', 1, 'bg-[#35f58a]'],
    ].map(([stage, count, color]) => (
      <span key={stage as string} className="flex items-center gap-2">
        <span className="w-16 shrink-0 text-[11px] text-zinc-400">{stage}</span>
        <span className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
          <span
            className={cn('block h-full rounded-full', color as string)}
            style={{ width: `${((count as number) / 4) * 100}%` }}
          />
        </span>
        <span className="w-3 text-right text-[11px] font-semibold text-white">{count}</span>
      </span>
    ))}
  </span>,

  // 4. A tracking link and what it did
  <span key="4" className="grid gap-2">
    <Line
      lead={<Icon name="external" className="size-3.5 shrink-0 text-[#67e8f9]" />}
      text="youragency.com/t/winter-fb"
      end={<span className="shrink-0 text-[10px] font-semibold text-[#8ff7c1]">● Live</span>}
    />
    <span className="grid grid-cols-3 gap-1.5 text-center">
      {[
        ['248', 'Clicks'],
        ['190', 'Visits'],
        ['12', 'Converted'],
      ].map(([value, label]) => (
        <span key={label} className="rounded-[10px] bg-[#0c0c0d] py-1.5 ring-1 ring-white/10">
          <span className="block text-[15px] leading-tight font-semibold text-white">{value}</span>
          <span className="block text-[10px] text-zinc-500">{label}</span>
        </span>
      ))}
    </span>
  </span>,

  // 5. Follow-ups that send themselves
  <span key="5" className="grid gap-1.5">
    {[
      ['Thanks, we got your message', 'At once'],
      ['Follow-up', 'Day 2'],
      ['Follow-up', 'Day 5'],
      ['Follow-up', 'Day 10'],
    ].map(([subject, when], i) => (
      <Line
        key={when}
        lead={<Icon name="mail" className="size-3.5 shrink-0 text-[#fde047]" />}
        text={subject!}
        end={
          <span
            className={cn(
              'shrink-0 text-[10px] font-semibold',
              i === 0 ? 'text-[#8ff7c1]' : 'text-zinc-500',
            )}
          >
            {when}
          </span>
        }
      />
    ))}
  </span>,
];
