import { Icon, type IconName, cn } from '@shimanto/ui';
import type { ReactNode } from 'react';

/**
 * The pictures on the Bangla page's "চেনা লাগছে?" cards: each problem drawn as a small scene,
 * the mess now on the left (tinted red, a little crooked) and the same job in ClientOS on the
 * right (tinted green, square and calm), an arrow between them. The screens are in English
 * with amounts in dollars, as the agency's clients (mostly abroad) would see them; the agency's
 * own sticky notes stay in Bangla. Decorative: the card's text says
 * the same in words, so the whole picture is hidden from screen readers. The names and amounts
 * are example data.
 */
export function PainVisual({
  index,
}: {
  /** Which card: 0 the brief, 1 payments, 2 status, 3 the client asking, 4 the bill, 5 the brand. */
  index: number;
}) {
  const scene = SCENES[index];
  if (!scene) return null;
  return (
    <div
      aria-hidden="true"
      className="relative grid h-[168px] grid-cols-2 overflow-hidden rounded-[18px] bg-black/40 ring-1 ring-white/[0.07] select-none"
    >
      <div className="relative overflow-hidden bg-[radial-gradient(120%_90%_at_0%_0%,rgba(248,113,113,0.12),transparent_70%)] p-3 pt-8">
        <Tag tone="red">Now</Tag>
        {scene.before}
      </div>
      <div className="relative overflow-hidden border-l border-white/[0.06] bg-[radial-gradient(120%_90%_at_100%_0%,rgba(53,245,138,0.13),transparent_70%)] p-3 pt-8">
        <Tag tone="green">With ClientOS</Tag>
        {scene.after}
      </div>
      <span className="absolute top-1/2 left-1/2 grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#0c0c0d] text-[13px] text-white ring-1 ring-white/20">
        →
      </span>
    </div>
  );
}

function Tag({ tone, children }: { tone: 'red' | 'green'; children: ReactNode }) {
  return (
    <span
      className={cn(
        'absolute top-2.5 left-3 rounded-full px-2 py-px text-[11px] leading-[1.5] font-semibold',
        tone === 'red' ? 'bg-[#f87171]/15 text-[#fca5a5]' : 'bg-[#35f58a]/15 text-[#8ff7c1]',
      )}
    >
      {children}
    </span>
  );
}

/** A small line of text inside a scene: one size, never wrapping. */
const t = 'block truncate text-[11px] leading-[1.45]';

/** A row in a ClientOS panel: an icon, a label, something on the right. */
function Row({ icon, text, end }: { icon: IconName; text: string; end?: ReactNode }) {
  return (
    <span className="flex items-center gap-1.5 rounded-[8px] bg-white/[0.05] px-2 py-1 ring-1 ring-white/[0.07]">
      <Icon name={icon} className="size-3 shrink-0 text-[#8ff7c1]" />
      <span className={cn(t, 'min-w-0 flex-1 text-zinc-200')}>{text}</span>
      {end}
    </span>
  );
}

function Chip({ tone, children }: { tone: 'green' | 'amber' | 'blue'; children: ReactNode }) {
  return (
    <span
      className={cn(
        'shrink-0 rounded-full px-1.5 text-[10px] leading-[1.6] font-semibold',
        tone === 'green' && 'bg-[#35f58a]/15 text-[#8ff7c1]',
        tone === 'amber' && 'bg-[#fbbf24]/15 text-[#fcd34d]',
        tone === 'blue' && 'bg-[#2E9BF7]/20 text-[#93c5fd]',
      )}
    >
      {children}
    </span>
  );
}

/** A chat bubble from someone else, WhatsApp grey or green. */
function Bubble({
  children,
  tone = 'grey',
  className,
}: {
  children: ReactNode;
  tone?: 'grey' | 'green';
  className?: string;
}) {
  return (
    <span
      className={cn(
        'block w-fit max-w-full rounded-[10px] px-2 py-1 shadow-[0_6px_14px_-6px_rgba(0,0,0,0.8)]',
        tone === 'green' ? 'bg-[#005c4b] text-[#e9fff8]' : 'bg-[#202c33] text-zinc-200',
        className,
      )}
    >
      <span className={t}>{children}</span>
    </span>
  );
}

const SCENES: Array<{ before: ReactNode; after: ReactNode }> = [
  // 0. The brief, lost in a WhatsApp group
  {
    before: (
      <span className="grid gap-1.5">
        <Bubble className="-rotate-2">Can you resend the brief?</Bubble>
        <Bubble tone="green" className="ml-auto rotate-1">
          Which file?
        </Bubble>
        <Bubble className="-rotate-1">The one from last week…</Bubble>
        <span className="absolute top-2 right-2.5 rounded-full bg-[#f87171] px-1.5 text-[10px] leading-[1.6] font-bold text-white">
          99+
        </span>
      </span>
    ),
    after: (
      <span className="grid gap-1.5">
        <span className={cn(t, 'font-semibold text-white')}>Order #1042</span>
        <Row
          icon="list"
          text="Brief"
          end={<Icon name="check" className="size-3 text-[#8ff7c1]" />}
        />
        <Row icon="paperclip" text="3 files" />
        <Row icon="chat" text="Chat" end={<Chip tone="blue">2</Chip>} />
      </span>
    ),
  },
  // 1. Payments as screenshots
  {
    before: (
      <span className="relative block h-full">
        {[
          'left-0 top-1 -rotate-6',
          'left-[30%] top-3 rotate-3',
          'left-[12%] top-[46px] rotate-[8deg]',
        ].map((place, i) => (
          <span
            key={place}
            className={cn(
              'absolute w-[58%] rounded-[8px] bg-[#0070E0] p-1.5 shadow-[0_8px_18px_-6px_rgba(0,0,0,0.9)] ring-1 ring-white/20',
              place,
            )}
          >
            <span className="block h-1 w-1/2 rounded bg-white/60" />
            <span className="mt-1 block text-[12px] leading-none font-bold text-white">
              ${['500', '?', '1,200'][i]}
            </span>
            <span className="mt-1 block h-1 w-3/4 rounded bg-white/35" />
          </span>
        ))}
        <span className="absolute right-0 bottom-0 rounded-full bg-black/70 px-1.5 text-[10px] leading-[1.6] text-[#fca5a5]">
          Who sent this?
        </span>
      </span>
    ),
    after: (
      <span className="grid gap-1.5">
        <Row icon="receipt" text="INV-0142" end={<Chip tone="green">Paid</Chip>} />
        <Row icon="receipt" text="INV-0143" end={<Chip tone="green">Paid</Chip>} />
        <Row icon="receipt" text="INV-0144" end={<Chip tone="amber">Due</Chip>} />
      </span>
    ),
  },
  // 2. Who is stuck where, kept in your head and on sticky notes
  {
    before: (
      <span className="relative block h-full">
        {[
          { text: 'রহিমের লোগো?', place: 'left-0 top-0 -rotate-6 bg-[#fde047]' },
          { text: 'অ্যাড কবে?', place: 'right-0 top-4 rotate-6 bg-[#fdba74]' },
          { text: 'ওয়েবসাইট??', place: 'left-[14%] top-[52px] rotate-2 bg-[#f9a8d4]' },
        ].map((note) => (
          <span
            key={note.text}
            className={cn(
              'absolute w-[64%] rounded-[4px] px-1.5 py-1.5 text-[#1c1917] shadow-[0_8px_16px_-6px_rgba(0,0,0,0.9)]',
              note.place,
            )}
          >
            <span className={cn(t, 'font-semibold')}>{note.text}</span>
          </span>
        ))}
      </span>
    ),
    after: (
      <span className="grid gap-1.5">
        <Row icon="file" text="Logo · Acme" end={<Chip tone="blue">Brief</Chip>} />
        <Row icon="megaphone" text="Ads · Northwind" end={<Chip tone="amber">In progress</Chip>} />
        <Row icon="code" text="Website · Pixel" end={<Chip tone="green">Delivered</Chip>} />
      </span>
    ),
  },
  // 3. The client asking again and again
  {
    before: (
      <span className="grid gap-1.5">
        <Bubble className="-rotate-1">Any update on this?</Bubble>
        <Bubble className="rotate-1">Hello??</Bubble>
        <Bubble className="-rotate-2">Still waiting…</Bubble>
        <span className={cn(t, 'text-[10px] text-zinc-500')}>11:42 PM</span>
      </span>
    ),
    after: (
      <span className="grid gap-2 rounded-[10px] bg-white/[0.05] p-2 ring-1 ring-white/[0.07]">
        <span className="flex items-center justify-between gap-1">
          <span className={cn(t, 'font-semibold text-white')}>Your order</span>
          <Chip tone="amber">In progress</Chip>
        </span>
        <span className="block h-1.5 overflow-hidden rounded-full bg-white/10">
          <span className="block h-full w-[70%] rounded-full bg-gradient-to-r from-[#35f58a] to-[#2E9BF7]" />
        </span>
        <span className="flex justify-between text-[10px] leading-none text-zinc-400">
          <span>Brief</span>
          <span className="text-white">Work</span>
          <span>Delivery</span>
        </span>
      </span>
    ),
  },
  // 4. A dollar bill every month, against one price once
  {
    before: (
      <span className="grid gap-1.5">
        {['January', 'February', 'March'].map((month) => (
          <span
            key={month}
            className="flex items-center justify-between gap-1 rounded-[8px] bg-[#f87171]/[0.08] px-2 py-1 ring-1 ring-[#f87171]/20"
          >
            <span className={cn(t, 'text-zinc-300')}>{month}</span>
            <s className="text-[11px] font-semibold text-[#f87171]">$99</s>
          </span>
        ))}
        <span className={cn(t, 'text-[10px] text-[#fca5a5]')}>Every month, forever</span>
      </span>
    ),
    after: (
      <span className="grid h-full content-center justify-items-center gap-1 text-center">
        <span className="text-[26px] leading-none font-semibold text-white">
          $0<span className="text-sm font-medium text-zinc-400">/mo</span>
        </span>
        <Chip tone="green">Yours for life</Chip>
        <span className={cn(t, 'text-[10px] text-zinc-400')}>No monthly bill, ever</span>
      </span>
    ),
  },
  // 5. Links that look like anyone's, against a portal in your own name
  {
    before: (
      <span className="grid gap-1.5">
        {['drive.google.com/…', 'wa.me/8801…', 'docs.google.com/…'].map((link, i) => (
          <span
            key={link}
            className={cn(
              'flex items-center gap-1 rounded-[8px] bg-white/[0.04] px-2 py-1 text-zinc-400 ring-1 ring-white/[0.06]',
              i === 1 && 'rotate-1',
            )}
          >
            <Icon name="external" className="size-3 shrink-0" />
            <span className={cn(t, 'font-mono text-[10px]')}>{link}</span>
          </span>
        ))}
      </span>
    ),
    after: (
      <span className="block overflow-hidden rounded-[10px] bg-[#0a0a0b] ring-1 ring-white/15">
        <span className="flex items-center gap-1 border-b border-white/10 bg-white/[0.04] px-1.5 py-1">
          <Icon name="lock" className="size-2.5 shrink-0 text-[#8ff7c1]" />
          <span className="truncate font-mono text-[9px] text-zinc-300">portal.youragency.com</span>
        </span>
        <span className="flex items-center gap-1.5 p-2">
          <span className="grid size-6 shrink-0 place-items-center rounded-[7px] bg-gradient-to-br from-[#35f58a] to-[#2E9BF7] text-[11px] font-bold text-[#03140c]">
            A
          </span>
          <span className="min-w-0">
            <span className={cn(t, 'font-semibold text-white')}>Your Agency</span>
            <span className={cn(t, 'text-[10px] text-zinc-400')}>Welcome back, Northwind</span>
          </span>
        </span>
      </span>
    ),
  },
];
