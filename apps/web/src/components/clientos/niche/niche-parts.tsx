/* eslint-disable @next/next/no-img-element -- brand logos, small SVGs */
import { Icon, type IconName, cn } from '@shimanto/ui';
import type { ReactNode } from 'react';
import { type Feature, type FlowNode, nicheShared as s } from '@/content/clientos-bd-niches';

/*
 * The niche pages' design system: dark, full-width bento. A near-black page; tiles of a slightly
 * lighter black with a white hairline and a lit top edge; big type, white with an orange second
 * line; small Latin labels over big figures; drawn mini UIs on a dot-grid stage; and one accent,
 * ClientOS's orange, as the buttons and the glow. Status colours are ClientOS's dark-mode ones.
 */
export const ACCENT = '#fd4105';
export const ACCENT_SOFT = 'rgba(253,65,5,0.14)';
export const INK = '#fafafa';
export const BODY = '#a1a1aa';
export const MUTED = '#8b8b94';
export const STATUS = {
  success: '#5fbf86',
  warning: '#e8b44f',
  progress: '#6fa3c7',
  danger: '#f07070',
} as const;

/** A bento tile: a lighter black, a white hairline, a lit top edge. */
export const card =
  'rounded-[24px] border border-white/[0.08] bg-[#111113] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]';

/** A brand logo drawn in one quiet tone, so the page keeps one colour: orange. */
export const mono = 'brightness-0 invert opacity-70';

/** The faint dot grid behind the hero and inside a stage. */
export const dots =
  'bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:20px_20px]';

/** The page's width: full, with room at the sides. */
export const WIDE = 'mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-10';

/** A small Latin label over a figure: capitals, wide tracking. */
export function MonoLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        'niche-latin text-[12px] font-semibold tracking-[0.14em] text-[#8b8b94] uppercase',
        className,
      )}
    >
      {children}
    </p>
  );
}

/** The eyebrow over a headline: a small dark pill with an orange dot. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 text-[13px] font-semibold text-white/75 md:text-[14px]">
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full shadow-[0_0_10px_2px_rgba(253,65,5,0.7)]"
        style={{ background: ACCENT }}
      />
      {children}
    </p>
  );
}

/** The green second line of a headline: one flat orange, the page's only accent. */
export function Glow({ children }: { children: ReactNode }) {
  return (
    <span className="block bg-[linear-gradient(180deg,#d9f5e4_10%,#7fd8a4_90%)] bg-clip-text py-[0.06em] text-transparent">
      {children}
    </span>
  );
}

/** A section's head: the eyebrow, the headline, its second line in a quieter grey. */
export function Head({
  id,
  eyebrow,
  title,
  rest,
}: {
  id: string;
  eyebrow: string;
  title: string;
  rest?: string;
}) {
  return (
    <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2
        id={id}
        className="mt-5 text-[30px] leading-[1.2] font-medium tracking-[-0.01em] text-balance text-white md:text-[42px]"
      >
        {title}
        {rest && <span className="block text-white/45">{rest}</span>}
      </h2>
    </div>
  );
}

/** A tinted stage with the dot grid, where a drawn mini UI sits. */
function Stage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative overflow-hidden rounded-[18px] border border-white/[0.06] bg-[#0b0b0d] select-none',
        dots,
        className,
      )}
    >
      {children}
    </div>
  );
}

/** A quiet status pill: white on a faint tile. */
function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="niche-latin inline-flex items-center gap-1 rounded-full bg-[#74d39c]/[0.12] px-2.5 py-0.5 text-[12px] leading-5 font-semibold whitespace-nowrap text-[#a6e6c1]">
      {children}
    </span>
  );
}

/* ───────────── The logos it works with, sliding by in two rows ───────────── */

function Brand({ name, logo, color }: { name: string; logo?: string; color?: string }) {
  return (
    <li className="flex h-12 shrink-0 items-center gap-2.5 rounded-full border border-white/[0.08] bg-[#111113] pr-5 pl-2">
      <span className="grid size-8 place-items-center rounded-full bg-white/[0.06] ring-1 ring-white/10">
        {logo ? (
          <img
            src={logo}
            alt=""
            width={18}
            height={18}
            className={cn('size-[18px] object-contain', mono)}
          />
        ) : (
          <span
            className="grid size-[18px] place-items-center rounded-[5px] text-[10px] font-bold text-white"
            style={{ background: color }}
          >
            {name.charAt(0)}
          </span>
        )}
      </span>
      <span className="niche-latin text-[15px] font-semibold whitespace-nowrap text-white/85">
        {name}
      </span>
    </li>
  );
}

export function BrandMarquee() {
  const items = s.brands.items;
  const half = Math.ceil(items.length / 2);
  const rows = [items.slice(0, half), items.slice(half)];
  return (
    <section aria-labelledby="niche-brands" className="pt-2 pb-10 md:pt-4 md:pb-16">
      <p
        id="niche-brands"
        className="px-5 text-center text-[14px] font-medium text-[#8b8b94] md:text-[15px]"
      >
        {s.brands.note}
      </p>
      {/* Every name once for a screen reader; the moving rows are a picture of them. */}
      <ul className="sr-only">
        {items.map((item) => (
          <li key={item.name}>{item.name}</li>
        ))}
      </ul>
      <div
        aria-hidden="true"
        className="mt-7 grid gap-3 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]"
      >
        {rows.map((row, r) => (
          <div key={r} className="overflow-hidden">
            <ul
              className={cn(
                'flex w-max gap-3 motion-safe:animate-[clos-marquee_45s_linear_infinite]',
                r === 1 && 'motion-safe:[animation-direction:reverse]',
              )}
            >
              {[...row, ...row, ...row, ...row].map((item, i) => (
                <Brand key={`${item.name}-${i}`} {...item} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────────── The dream: a bento of a shop that runs itself ───────────── */

/** Twelve days of orders, from the demo workspace's shape. */
const BARS = [34, 48, 40, 62, 55, 70, 58, 76, 66, 84, 72, 96];

/** One figure block: small label, big figure, title, grey line. */
function Figure({
  label,
  big,
  title,
  body,
}: {
  label: string;
  big: string;
  title: string;
  body: string;
}) {
  return (
    <div>
      <MonoLabel className="text-[#74d39c]">{label}</MonoLabel>
      <p className="niche-display mt-2 bg-[linear-gradient(180deg,#ffffff_40%,#a6e6c1)] bg-clip-text py-[0.12em] text-[48px] leading-[1.15] font-semibold text-transparent md:text-[60px]">
        {big}
      </p>
      <h3 className="mt-4 text-[20px] font-semibold text-white md:text-[22px]">{title}</h3>
      <p className="mt-1 text-[15px] text-[#a1a1aa]">{body}</p>
    </div>
  );
}

/** A half gauge: how much of the delivery time is left. */
function Gauge({ value }: { value: number }) {
  const r = 80;
  const length = Math.PI * r;
  return (
    <svg viewBox="0 0 200 112" className="w-full max-w-[260px]">
      <defs>
        <linearGradient id="gauge-fill" x1="0" x2="1">
          <stop offset="0" stopColor="#ff8a4c" />
          <stop offset="1" stopColor={ACCENT} />
        </linearGradient>
      </defs>
      <path
        d="M20 100a80 80 0 0 1 160 0"
        fill="none"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path
        d="M20 100a80 80 0 0 1 160 0"
        fill="none"
        stroke="url(#gauge-fill)"
        strokeWidth="16"
        strokeLinecap="round"
        strokeDasharray={`${length * value} ${length}`}
        style={{ filter: 'drop-shadow(0 0 8px rgba(253,65,5,0.35))' }}
      />
    </svg>
  );
}

export function DreamBento({ title, rest }: { title: string; rest: string }) {
  const d = s.dream;
  return (
    <>
      <Head id="niche-dream" eyebrow={d.eyebrow} title={title} rest={rest} />
      <div className="mt-12 grid gap-4 md:mt-16 md:grid-cols-6 md:gap-5">
        {/* The store, open all night: the orders as bars, glowing */}
        <article
          className={cn(
            'relative flex flex-col overflow-hidden p-6 md:col-span-4 md:p-9',
            card,
            'bg-[#111113] bg-[image:radial-gradient(120%_90%_at_100%_0%,rgba(116,211,156,0.12),transparent_55%)]',
          )}
        >
          <div className="relative grid flex-1 gap-8 md:grid-cols-[1fr_1.2fr]">
            <div className="md:self-end">
              <Figure {...d.store} />
            </div>
            <div aria-hidden="true" className="flex flex-col">
              <p className="mb-4 flex items-center justify-between">
                <span className="niche-display text-[15px] font-medium tracking-normal text-white/75">
                  {d.store.chart}
                </span>
                <span className="niche-latin text-[11px] font-semibold tracking-[0.14em] text-white/40">
                  ORDERS
                </span>
              </p>
              <div className="flex h-44 items-end gap-1.5 md:h-auto md:min-h-56 md:flex-1">
                {BARS.map((h, i) => (
                  <span
                    key={i}
                    className="flex-1 rounded-t-[6px]"
                    style={{
                      height: `${h}%`,
                      background:
                        i === BARS.length - 1
                          ? `linear-gradient(to top, #3fae73, #a6e6c1)`
                          : `linear-gradient(to top, rgba(255,255,255,0.05), rgba(255,255,255,${0.12 + i * 0.012}))`,
                      boxShadow:
                        i === BARS.length - 1 ? '0 0 28px rgba(116,211,156,0.45)' : undefined,
                    }}
                  />
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2 rounded-[12px] bg-white/[0.06] px-3 py-2 ring-1 ring-white/10">
                <span className="size-2 rounded-full bg-[#28c840] shadow-[0_0_8px_#28c840]" />
                <span className="niche-latin text-[14px] font-semibold text-white">New order</span>
                <span className="niche-latin text-[13px] font-medium text-white/50">ORD-9014</span>
                <span className="niche-latin ml-auto text-[15px] font-semibold text-white">
                  $450
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2 rounded-[12px] bg-white/[0.035] px-3 py-2 ring-1 ring-white/[0.07]">
                <span className="size-2 rounded-full" style={{ background: ACCENT }} />
                <span className="niche-latin text-[14px] font-semibold text-white/85">
                  Invoice paid
                </span>
                <span className="niche-latin text-[13px] font-medium text-white/45">INV-0042</span>
                <span className="niche-latin ml-auto text-[15px] font-semibold text-white/85">
                  $1,200
                </span>
              </div>
            </div>
          </div>
        </article>

        {/* The delivery timer, as a glowing gauge */}
        <article className={cn('flex flex-col p-6 md:col-span-2 md:p-8', card)}>
          <Stage className="grid place-items-center px-6 pt-7 pb-4">
            <Gauge value={0.68} />
            <span className="-mt-10 text-center">
              <span className="niche-latin block text-[26px] font-semibold text-white">2d 04h</span>
              <span className="block text-[12px] text-[#8b8b94]">{d.timer.left}</span>
            </span>
          </Stage>
          <div className="mt-6 flex-1 content-end md:grid">
            <Figure {...d.timer} />
          </div>
        </article>

        {/* The client's portal: a ring with a tick, and the order's steps */}
        <article className={cn('flex flex-col p-6 md:col-span-2 md:p-8', card)}>
          <Stage className="flex items-center gap-5 p-5">
            <span className="relative grid size-20 shrink-0 place-items-center">
              <svg viewBox="0 0 80 80" className="absolute inset-0 -rotate-90">
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="7"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  stroke="#74d39c"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 34} 999`}
                  style={{ filter: 'drop-shadow(0 0 8px rgba(116,211,156,0.5))' }}
                />
              </svg>
              <span className="grid size-9 place-items-center rounded-full bg-[#74d39c] text-[#0b0b0d]">
                <Icon name="check" className="size-5" strokeWidth={2.4} />
              </span>
            </span>
            <ul className="grid min-w-0 gap-1.5">
              <li>
                <Pill>✓ Brief</Pill>
              </li>
              <li>
                <Pill>✓ In progress</Pill>
              </li>
              <li>
                <Pill>✓ {d.portal.done}</Pill>
              </li>
            </ul>
          </Stage>
          <div className="mt-6 flex-1 content-end md:grid">
            <Figure {...d.portal} />
          </div>
        </article>

        {/* Everything in your name: the shield and the tags */}
        <article className={cn('flex flex-col justify-center p-6 md:col-span-4 md:p-9', card)}>
          <div className="grid gap-8 md:grid-cols-2 md:items-center">
            <Figure {...d.own} />
            <Stage className="p-5 md:p-6">
              <div className="flex items-center gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-[14px] bg-[#74d39c] text-[#0b0b0d] shadow-[0_0_30px_-6px_rgba(116,211,156,0.55)]">
                  <Icon name="shield" className="size-6" strokeWidth={2.2} />
                </span>
                <span className="min-w-0">
                  <span className="niche-latin block truncate text-[16px] font-semibold text-white">
                    portal.yourname.com
                  </span>
                  <span className="flex items-center gap-1.5 text-[12px] text-[#8b8b94]">
                    <Icon name="lock" className="size-3" /> SSL · your server
                  </span>
                </span>
              </div>
              <ul className="mt-5 flex flex-wrap gap-2">
                {d.own.tags.map((tag) => (
                  <li
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#74d39c]/[0.08] px-3 py-1.5 text-[13px] font-medium text-[#a6e6c1] ring-1 ring-[#74d39c]/25"
                  >
                    <Icon name="check" className="size-3.5" />
                    {tag}
                  </li>
                ))}
              </ul>
            </Stage>
          </div>
        </article>
      </div>
      <p className="mt-5 text-center text-[13px] text-[#71717a]">{d.demoNote}</p>
    </>
  );
}

/* ───────────── Every part of ClientOS, four tiles side by side ───────────── */

/** A count as the page writes it (the pages are English now, so plain digits). */
export const bn = (n: number) => String(n);

/* ───────────── From the first order to the next: the whole of ClientOS as one journey ───────────── */

/** A small panel inside a step's picture. */
function Pane({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'rounded-[12px] bg-[#151518] p-2.5 shadow-[0_12px_30px_-12px_rgba(0,0,0,0.9)] ring-1 ring-white/[0.08]',
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Step 1: a package on the client's screen, the coupon on, and the new order arriving. */
function OrderPicture() {
  return (
    <>
      <Pane className="absolute top-4 left-4 w-[54%]">
        <p className="text-[10px] text-white/45">SEO growth · Standard</p>
        <p className="niche-latin mt-0.5 text-[15px] font-semibold text-white">৳25,000</p>
        <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#74d39c]/12 px-1.5 py-0.5 text-[9px] font-semibold text-[#a6e6c1]">
          <Icon name="tag" className="size-2.5" /> SAVE10 applied
        </p>
        <span className="mt-2 block rounded-[7px] bg-[#fd4105] py-1 text-center text-[10px] font-semibold text-white">
          Order now
        </span>
      </Pane>
      <Pane className="absolute top-1/2 right-3 flex w-[40%] -translate-y-1/2 items-center gap-2 py-2">
        <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#74d39c] text-[#0b0b0d]">
          <Icon name="cart" className="size-2.5" />
        </span>
        <span className="min-w-0">
          <span className="block text-[10px] font-semibold whitespace-nowrap text-white">
            New order
          </span>
          <span className="niche-latin block truncate text-[9px] text-white/45">
            ORD-9014 · paid
          </span>
        </span>
      </Pane>
    </>
  );
}

/** Step 2: the order moving through its milestones, the clock, and the file going out. */
function DeliverPicture() {
  const rows = [
    { text: 'Brief received', done: true },
    { text: 'First draft', done: true },
    { text: 'Final delivery', done: false },
  ];
  return (
    <>
      <Pane className="absolute top-4 left-4 w-[56%]">
        <div className="flex items-center justify-between">
          <p className="niche-latin text-[10px] font-semibold text-white">ORD-9014</p>
          <span className="niche-latin rounded-full bg-[#fbbf24]/12 px-1.5 py-0.5 text-[9px] text-[#fcd34d]">
            2d 4h left
          </span>
        </div>
        <div className="mt-2 h-1 rounded-full bg-white/[0.07]">
          <div className="h-full w-2/3 rounded-full bg-[#74d39c]" />
        </div>
        <ul className="mt-2 grid gap-1">
          {rows.map((row) => (
            <li key={row.text} className="flex items-center gap-1.5 text-[10px] text-white/70">
              <span
                className={cn(
                  'grid size-3 place-items-center rounded-full',
                  row.done ? 'bg-[#74d39c] text-[#0b0b0d]' : 'ring-1 ring-white/25',
                )}
              >
                {row.done && <Icon name="check" className="size-2" strokeWidth={3} />}
              </span>
              {row.text}
            </li>
          ))}
        </ul>
      </Pane>
      <Pane className="absolute right-3 bottom-4 flex w-[40%] items-center gap-2 py-2">
        <span className="grid size-6 shrink-0 place-items-center rounded-[7px] bg-white/[0.07] text-white/70">
          <Icon name="paperclip" className="size-3" />
        </span>
        <span className="min-w-0">
          <span className="niche-latin block truncate text-[10px] font-semibold text-white">
            final.pdf
          </span>
          <span className="block text-[9px] text-[#a6e6c1]">Approved</span>
        </span>
      </Pane>
    </>
  );
}

/** Step 3: the client's message, their review, and a question that became a ticket. */
function ReturnPicture() {
  return (
    <>
      <div className="absolute top-4 left-4 max-w-[70%] rounded-[12px] rounded-bl-[4px] bg-[#1d1d21] px-2.5 py-2 text-[10px] text-white/85 ring-1 ring-white/[0.08]">
        Same again next month?
      </div>
      <div className="absolute top-[52px] right-4 max-w-[60%] rounded-[12px] rounded-br-[4px] bg-[#74d39c] px-2.5 py-2 text-[10px] font-medium text-[#0b0b0d]">
        Done, monthly plan set
      </div>
      <Pane className="absolute bottom-4 left-4 w-[56%] py-2">
        <p className="text-[11px] tracking-[2px] text-[#fbbf24]">★★★★★</p>
        <p className="mt-0.5 text-[9px] text-white/50">New review, Acme Inc</p>
      </Pane>
    </>
  );
}

/** Step 4: the month's revenue as bars, and the margin after costs. */
function ProfitPicture() {
  const bars = [34, 52, 41, 66, 58, 82, 74];
  return (
    <>
      <Pane className="absolute inset-x-4 top-4 bottom-4">
        <div className="flex items-start justify-between">
          <span>
            <span className="block text-[9px] text-white/45">Revenue this month</span>
            <span className="niche-latin block text-[14px] font-semibold text-white">
              ৳1,84,500
            </span>
          </span>
          <span className="niche-latin rounded-full bg-[#74d39c]/12 px-1.5 py-0.5 text-[9px] font-semibold text-[#a6e6c1]">
            Margin 62%
          </span>
        </div>
        <div className="absolute inset-x-2.5 bottom-2.5 flex h-[46%] items-end gap-1.5">
          {bars.map((bar, i) => (
            <span
              key={i}
              className={cn(
                'flex-1 rounded-t-[3px]',
                i === bars.length - 2 ? 'bg-[#fd4105]' : 'bg-white/[0.14]',
              )}
              style={{ height: `${bar}%` }}
            />
          ))}
        </div>
      </Pane>
    </>
  );
}

const PICTURES = [OrderPicture, DeliverPicture, ReturnPicture, ProfitPicture];

/**
 * Everything ClientOS does, told as one order's journey: a client orders, you deliver, they come
 * back, you see the profit. Each step has a small picture of that moment and, under it, every
 * feature that does the work there. Under the four, what matters most to this buyer.
 */
export function Journey({
  id,
  eyebrow,
  title,
  rest,
  highlights,
}: {
  id: string;
  eyebrow: string;
  title: string;
  rest: string;
  highlights: Feature[];
}) {
  const suite = s.suite;
  const total = suite.groups.reduce((sum, group) => sum + group.items.length, 0);
  return (
    <>
      <Head id={id} eyebrow={eyebrow} title={title} rest={rest} />
      <p className="mt-5 text-center text-[15px] text-[#a1a1aa]">
        <span className="font-semibold text-white">{bn(total)}</span>
        {suite.count}
      </p>

      <ol className={cn(WIDE, 'relative mt-10 grid gap-4 sm:grid-cols-2 md:mt-14 xl:grid-cols-4')}>
        {/* The thread through the four steps, on a wide screen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[88px] right-[12%] left-[12%] hidden h-px bg-[linear-gradient(90deg,transparent,rgba(116,211,156,0.5),rgba(116,211,156,0.5),transparent)] xl:block"
        />
        {suite.groups.map((group, g) => {
          const Picture = PICTURES[g] ?? OrderPicture;
          return (
            <li key={group.title} className={cn('relative flex flex-col p-3', card)}>
              <div
                aria-hidden="true"
                className={cn(
                  'relative h-[176px] overflow-hidden rounded-[18px] border border-white/[0.06] bg-[#0b0b0d] bg-[image:radial-gradient(70%_80%_at_50%_0%,rgba(116,211,156,0.1),transparent)] select-none',
                  dots,
                )}
              >
                <Picture />
              </div>
              <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
                <p className="niche-latin flex items-center gap-2 text-[12px] font-semibold tracking-[0.1em] text-[#74d39c] uppercase">
                  <span className="grid size-5 place-items-center rounded-full bg-[#74d39c] text-[11px] text-[#0b0b0d]">
                    {g + 1}
                  </span>
                  {group.step}
                </p>
                <h3 className="mt-2 text-[19px] font-semibold text-white">{group.title}</h3>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {group.items.map((item) => (
                    <li
                      key={item.text}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.035] px-2.5 py-1 text-[12.5px] whitespace-nowrap text-white/70 ring-1 ring-white/[0.06]"
                    >
                      <Icon name={item.icon} className="size-3 text-[#ff8a4c]" />
                      {item.text}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ol>

      {/* What this buyer cares about most, short */}
      <div className={cn(WIDE, 'mt-4')}>
        <ul className="grid gap-px overflow-hidden rounded-[24px] bg-white/[0.06] ring-1 ring-white/[0.06] sm:grid-cols-2 lg:grid-cols-3">
          {highlights.map((item) => (
            <li key={item.title} className="flex gap-3.5 bg-[#0f0f11] p-5">
              <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-[#74d39c]/10 text-[#74d39c] ring-1 ring-[#74d39c]/20">
                <Icon name={item.icon} className="size-[18px]" />
              </span>
              <span className="min-w-0">
                <span className="block text-[15px] font-semibold text-white">{item.title}</span>
                <span className="mt-0.5 block text-[13.5px] text-white/55">{item.body}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

/* ───────────── The stats, as a row of four lit tiles ───────────── */

export function StatsBanner() {
  const b = s.banner;
  return (
    <div className="relative overflow-hidden rounded-[32px] border border-white/[0.08] bg-[#0e0e10] bg-[image:radial-gradient(80%_120%_at_50%_120%,rgba(116,211,156,0.16),transparent_60%)] px-5 pt-10 pb-24 md:rounded-[40px] md:px-12 md:pt-14 md:pb-32">
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000,transparent)]',
          dots,
        )}
      />
      <div className="relative flex justify-center">
        <Eyebrow>{b.eyebrow}</Eyebrow>
      </div>
      <dl className="relative mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {b.stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-[20px] border border-white/[0.08] bg-white/[0.03] px-4 py-6 text-center backdrop-blur md:py-8"
          >
            <dt className="sr-only">{stat.label}</dt>
            <dd>
              <span className="niche-display block text-[42px] leading-none font-semibold text-white md:text-[64px]">
                {stat.big}
              </span>
              <span className="mt-3 block text-[14px] text-white/55 md:text-[15px]">
                {stat.label}
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <svg
        aria-hidden="true"
        viewBox="0 0 1000 120"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-20 w-full md:h-28"
      >
        <defs>
          <linearGradient id="banner-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={ACCENT} stopOpacity="0.35" />
            <stop offset="1" stopColor={ACCENT} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0 110 C120 104 200 96 300 88 S480 80 560 62 S760 40 840 26 S960 8 1000 4 V120 H0 Z"
          fill="url(#banner-fill)"
        />
        <path
          d="M0 110 C120 104 200 96 300 88 S480 80 560 62 S760 40 840 26 S960 8 1000 4"
          fill="none"
          stroke="#ff6a3d"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}

/* ───────────── The everyday mess: the tools it lives in now, then ClientOS ───────────── */

/** A little tilt for each tool in the mess, so they read as a pile, not a row. */
const TILT = [-8, 5, -4, 7, -6];
const LIFT = [2, -4, 3, -2, 4];

/** One tool in the mess: its logo on a white tile, or an icon and its word on a dark chip. */
function MessTool({ tool, i }: { tool: FlowNode; i: number }) {
  const style = {
    transform: `rotate(${TILT[i % TILT.length]}deg) translateY(${LIFT[i % LIFT.length]}px)`,
  };
  return (
    <span className="relative" style={style}>
      {tool.logo ? (
        <span className="grid size-10 place-items-center rounded-[13px] bg-[#1a1a1e] shadow-[0_10px_24px_-8px_rgba(0,0,0,0.9)] ring-1 ring-white/10 md:size-14 md:rounded-[16px]">
          <img
            src={tool.logo}
            alt=""
            width={28}
            height={28}
            loading="lazy"
            className={cn('cos-live-logo size-5 object-contain md:size-6', mono)}
            style={{ animationDelay: `${i * 0.7}s` }}
          />
        </span>
      ) : (
        <span className="niche-latin flex h-9 items-center gap-1.5 rounded-full border border-white/10 bg-[#1a1a1e] pr-3 pl-2 text-[12px] font-semibold whitespace-nowrap text-white/75 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.9)] md:h-10 md:text-[13px]">
          <Icon name={tool.icon ?? 'alert'} className="size-3.5 text-white/45" />
          {tool.label}
        </span>
      )}
      {i === 0 && (
        <span className="niche-latin absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-white text-[10px] font-bold text-[#0b0b0d] ring-2 ring-[#0b0b0d]">
          9+
        </span>
      )}
    </span>
  );
}

/**
 * The everyday mess as a bento tile: on a stage, the tools it lives in now (WhatsApp, Sheets,
 * Gmail…) in a tilted pile with an unread badge, an arrow from red to orange, and ClientOS with
 * a green tick; under it the mess struck through and the fix.
 */
export function PainCard({
  pain,
  fix,
  tools,
  before,
  after,
}: {
  pain: string;
  fix: string;
  tools: FlowNode[];
  before: string;
  after: string;
}) {
  return (
    <li className={cn('flex flex-col overflow-hidden', card)}>
      <Stage className="m-2.5 mb-0 flex items-center gap-3 px-4 py-5 md:m-3 md:mb-0 md:min-h-44 md:gap-5 md:px-8 md:py-6">
        <span className="flex flex-wrap items-center gap-x-1.5 gap-y-2 md:gap-x-2.5">
          {tools.map((tool, i) => (
            <MessTool key={tool.label} tool={tool} i={i} />
          ))}
        </span>
        <span className="relative flex min-w-8 flex-1 items-center">
          <span className="h-[2px] flex-1 rounded-full bg-[linear-gradient(90deg,rgba(255,255,255,0.08),rgba(116,211,156,0.9))]" />
          <span className="-ml-1 size-0 border-y-[6px] border-l-[8px] border-y-transparent border-l-[#74d39c]" />
        </span>
        <span className="relative grid size-14 shrink-0 place-items-center rounded-[18px] bg-[#17171b] shadow-[0_0_36px_-8px_rgba(116,211,156,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] ring-1 ring-white/10 md:size-16">
          <img
            src="/clientos/mark.svg"
            alt=""
            width={32}
            height={32}
            className="size-7 md:size-8"
          />
        </span>
      </Stage>
      <div className="p-6 pt-5 md:p-8 md:pt-6">
        <p className="flex items-start gap-3 text-[15px] text-[#8b8b94]">
          <Dot tone="danger" icon="x" />
          <span className="line-through decoration-white/25 decoration-[1.5px]">
            <span className="sr-only">{before}: </span>
            {pain}
          </span>
        </p>
        <p className="mt-3 flex items-start gap-3 text-[17px] font-semibold text-white md:text-[19px]">
          <Dot tone="success" icon="check" />
          <span>
            <span className="sr-only">{after}: </span>
            {fix}
          </span>
        </p>
      </div>
    </li>
  );
}

function Dot({ tone, icon }: { tone: 'success' | 'danger'; icon: IconName }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full',
        tone === 'success' ? 'bg-[#74d39c]/[0.14] text-[#74d39c]' : 'bg-white/[0.06] text-white/40',
      )}
    >
      <Icon name={icon} className="size-3" />
    </span>
  );
}

/* ───────────── What this buyer gets: each feature, the mess it ends, and its flow ───────────── */

/** One step of a flow: a gateway's logo on white, or an orange icon, and its word. */
function FlowChip({ node, result = false }: { node: FlowNode; result?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-1.5 font-medium',
        result
          ? 'max-w-[52%] min-w-0 rounded-[14px] bg-[#74d39c]/[0.08] py-2 pr-3 pl-2 text-[13px] leading-snug font-semibold text-white ring-1 ring-[#74d39c]/30 transition duration-500 group-hover:bg-[#74d39c]/[0.14] group-hover:shadow-[0_0_32px_-6px_rgba(116,211,156,0.65)] group-hover:ring-[#74d39c]/60'
          : 'rounded-full border border-white/[0.08] bg-white/[0.04] py-1 pr-2.5 pl-1 text-[12px] whitespace-nowrap text-white/80 transition duration-500 group-hover:border-white/15 group-hover:text-white',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'grid size-5 shrink-0 place-items-center rounded-full',
          node.logo
            ? 'bg-white/[0.08] transition duration-500 group-hover:bg-white'
            : result
              ? 'bg-[#74d39c] text-[#0b0b0d]'
              : 'bg-white/[0.06] text-white/70',
        )}
      >
        {node.logo ? (
          <img
            src={node.logo}
            alt=""
            width={14}
            height={14}
            className={cn(
              'size-3.5 object-contain transition duration-500 group-hover:opacity-100 group-hover:brightness-100 group-hover:invert-0',
              mono,
            )}
          />
        ) : (
          <Icon name={node.icon ?? 'check'} className="size-3.5" strokeWidth={result ? 2.4 : 2} />
        )}
      </span>
      {node.label}
    </span>
  );
}

/**
 * A feature as a small card, picture first: what comes in (the order, the email, the role) on
 * the left, ClientOS's mark in the middle, and what comes out on the right, the way the hero's
 * strip reads. Then the line and what it means. Every card is the same size, so the grid stays
 * calm and short.
 */
export function FeatureCard({ item }: { item: Feature }) {
  return (
    <li
      className={cn(
        'group relative flex flex-col overflow-hidden p-3 transition duration-500 hover:border-white/[0.16]',
        card,
      )}
    >
      <Stage className="flex h-[136px] items-center justify-between gap-2 px-3">
        <span className="flex min-w-0 flex-col items-start gap-1.5">
          {item.flow.from.slice(0, 3).map((node) => (
            <FlowChip key={node.label} node={node} />
          ))}
        </span>
        <span className="flex shrink-0 items-center">
          <span className="h-px w-3 bg-white/20 sm:w-4" />
          <span className="grid size-9 place-items-center rounded-full bg-[#17171b] shadow-[0_0_20px_-6px_rgba(116,211,156,0.6)] ring-1 ring-[#74d39c]/30 transition duration-500 group-hover:ring-[#74d39c]/70">
            <img src="/clientos/mark.svg" alt="" width={18} height={18} className="size-[18px]" />
          </span>
          <span className="h-px w-3 bg-[#74d39c]/60 sm:w-4" />
        </span>
        <FlowChip node={item.flow.to} result />
      </Stage>
      <div className="px-3 pt-4 pb-3">
        <h3 className="flex items-center gap-2.5 text-[17px] font-semibold text-white md:text-[18px]">
          <Icon
            name={item.icon}
            className="size-[18px] shrink-0 text-white/50 transition duration-500 group-hover:text-[#74d39c]"
          />
          {item.title}
        </h3>
        <p className="mt-1.5 text-[14px] text-[#a1a1aa]">{item.body}</p>
      </div>
    </li>
  );
}
