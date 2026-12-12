import { Icon, cn } from '@shimanto/ui';
import type { ReactNode } from 'react';

/**
 * The Bangla ClientOS page's four steps, as four calm cards: a small, uncluttered screen on top
 * (in English with USD, the way a client abroad would see it), then the step's number, title and
 * one line in Bangla. The names and amounts in the screens are example data.
 */
export function StepCards({ steps }: { steps: ReadonlyArray<{ title: string; body: string }> }) {
  return (
    <ol className="grid gap-3 md:grid-cols-2 md:gap-4">
      {steps.map((step, i) => {
        const tone = TONES[i % TONES.length]!;
        return (
          <li
            key={step.title}
            className="flex flex-col overflow-hidden rounded-[24px] bg-white/[0.025] ring-1 ring-white/[0.09]"
          >
            <div
              aria-hidden="true"
              className="relative grid h-[200px] place-items-center overflow-hidden border-b border-white/[0.07] px-5 select-none md:h-[220px]"
              style={{
                backgroundImage: `radial-gradient(70% 90% at 50% 0%, ${tone}2e, transparent 70%), radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)`,
                backgroundSize: 'auto, 14px 14px',
              }}
            >
              <div className="w-full max-w-[320px]">{SCREENS[i]}</div>
            </div>
            <div className="flex flex-1 items-start gap-4 p-5 md:p-6">
              <span
                aria-hidden="true"
                className="grid size-11 shrink-0 place-items-center rounded-[13px] text-lg font-bold"
                style={{
                  background: `${tone}1f`,
                  color: tone,
                  boxShadow: `inset 0 0 0 1px ${tone}40`,
                }}
              >
                {BN[i]}
              </span>
              <div>
                <h3 className="text-[19px] leading-snug font-semibold text-white md:text-[21px]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-zinc-400 md:text-base">
                  {step.body}
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

const TONES = ['#a78bfa', '#2E9BF7', '#35f58a', '#facc15'];
const BN = ['১', '২', '৩', '৪'];

/** A dark panel, the screens' one surface. */
function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'rounded-[14px] bg-[#0c0c0d] p-3 shadow-[0_24px_50px_-24px_rgba(0,0,0,0.9)] ring-1 ring-white/10',
        className,
      )}
    >
      {children}
    </div>
  );
}

/** A product's one-colour mark, drawn through a mask in the given colour. */
function Mark({ name, color }: { name: string; color: string }) {
  const mask = `url(/clientos/brands/${name}.svg) center / contain no-repeat`;
  return (
    <span
      className="inline-block size-4 shrink-0"
      style={{ background: color, mask, WebkitMask: mask }}
    />
  );
}

function Chip({ children, tone }: { children: ReactNode; tone: string }) {
  return (
    <span
      className="shrink-0 rounded-full px-1.5 text-[10px] leading-[1.8] font-semibold"
      style={{ background: `${tone}26`, color: tone }}
    >
      {children}
    </span>
  );
}

function Tick({ tone = '#35f58a' }: { tone?: string }) {
  return (
    <span
      className="grid size-4 shrink-0 place-items-center rounded-full"
      style={{ background: `${tone}26`, color: tone }}
    >
      <Icon name="check" className="size-2.5" />
    </span>
  );
}

/** 1: a service on sale, three tiers, the middle one picked. */
const SellScreen = (
  <Panel>
    <div className="flex items-center justify-between">
      <span className="text-[13px] font-semibold text-white">Brand identity</span>
      <Chip tone="#35f58a">● Public</Chip>
    </div>
    <div className="mt-3 grid grid-cols-3 gap-1.5">
      {[
        ['Starter', '$450'],
        ['Growth', '$900'],
        ['Pro', '$1,500'],
      ].map(([name, price], i) => (
        <span
          key={name}
          className={cn(
            'rounded-[10px] px-2 py-2 text-center ring-1',
            i === 1 ? 'bg-[#a78bfa]/15 ring-[#a78bfa]/60' : 'bg-white/[0.03] ring-white/10',
          )}
        >
          <span className="block text-[10px] text-zinc-400">{name}</span>
          <span className="block text-[14px] font-semibold text-white">{price}</span>
        </span>
      ))}
    </div>
    <span className="mt-3 block rounded-[9px] bg-[#a78bfa] py-1.5 text-center text-[12px] font-semibold text-[#120a24]">
      Order now
    </span>
  </Panel>
);

/** 2: the client picks how to pay, the money lands, the brief comes next. */
const PayScreen = (
  <Panel>
    <span className="text-[10px] font-semibold tracking-wider text-zinc-500">PAY WITH</span>
    <div className="mt-2 grid grid-cols-2 gap-1.5">
      {(
        [
          { name: 'Card', mark: <Mark name="stripe" color="#8b84ff" /> },
          { name: 'PayPal', mark: <Mark name="paypal" color="#3aa0ff" />, on: true },
        ] as Array<{ name: string; mark: ReactNode; on?: boolean }>
      ).map((way) => (
        <span
          key={way.name}
          className={cn(
            'flex flex-col items-center gap-1 rounded-[10px] py-2 ring-1',
            way.on ? 'bg-[#2E9BF7]/15 ring-[#2E9BF7]/60' : 'bg-white/[0.03] ring-white/10',
          )}
        >
          {way.mark}
          <span className="text-[11px] font-medium text-zinc-200">{way.name}</span>
        </span>
      ))}
    </div>
    <span className="mt-3 flex items-center justify-center gap-1.5 rounded-[9px] bg-[#35f58a] py-1.5 text-[12px] font-semibold text-[#03140c]">
      <Icon name="check" className="size-3" /> Paid · $2,350
    </span>
    <span className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-zinc-400">
      <Icon name="list" className="size-3" /> Next: a few questions for your brief
    </span>
  </Panel>
);

/** 3: one order, its stages ticking over, the file and the approval inside it. */
const DeliverScreen = (
  <Panel>
    <div className="flex items-center justify-between">
      <span className="text-[13px] font-semibold text-white">Order #1042</span>
      <Chip tone="#35f58a">Approved</Chip>
    </div>
    <div className="mt-3 flex items-center">
      {['Brief', 'Work', 'Delivered', 'Approved'].map((stage, i, all) => (
        <span key={stage} className="flex flex-1 items-center last:flex-none">
          <span className="flex flex-col items-center gap-1">
            <Tick />
            <span className="text-[9.5px] text-zinc-400">{stage}</span>
          </span>
          {i < all.length - 1 && <span className="mx-1 mb-4 h-px flex-1 bg-[#35f58a]/50" />}
        </span>
      ))}
    </div>
    <span className="mt-2 flex items-center gap-2 rounded-[9px] bg-white/[0.04] px-2.5 py-1.5 ring-1 ring-white/10">
      <Icon name="paperclip" className="size-3.5 text-zinc-400" />
      <span className="flex-1 truncate text-[11.5px] text-zinc-200">logo-final.zip</span>
      <span className="text-[10px] text-zinc-500">4.2 MB</span>
    </span>
  </Panel>
);

/** 4: a monthly retainer billing itself. */
const BillScreen = (
  <Panel>
    <div className="flex items-center justify-between">
      <span className="text-[13px] font-semibold text-white">Retainer · Northwind</span>
      <span className="text-[12px] font-semibold text-white">
        $1,500<span className="text-zinc-500">/mo</span>
      </span>
    </div>
    <ul className="mt-2.5 grid gap-1.5">
      {(
        [
          ['INV-0142', 'Oct', 'Paid', '#35f58a'],
          ['INV-0157', 'Nov', 'Paid', '#35f58a'],
          ['INV-0171', 'Dec', 'Auto-billed', '#facc15'],
        ] as const
      ).map(([no, month, state, tone]) => (
        <li
          key={no}
          className="flex items-center gap-2 rounded-[9px] bg-white/[0.04] px-2.5 py-1.5 ring-1 ring-white/[0.08]"
        >
          <Icon name="receipt" className="size-3.5 text-zinc-500" />
          <span className="flex-1 text-[11.5px] text-zinc-200">
            {no} <span className="text-zinc-500">· {month}</span>
          </span>
          <Chip tone={tone}>{state}</Chip>
        </li>
      ))}
    </ul>
  </Panel>
);

const SCREENS = [SellScreen, PayScreen, DeliverScreen, BillScreen];
