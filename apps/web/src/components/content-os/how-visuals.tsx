import { Icon, cn } from '@shimanto/ui';
import type { ContentOsCopy } from '@/content/content-os';
import { BotMark } from './bot-chat';
import { ClaudeMark } from './claude-mark';

type Visual = ContentOsCopy['how']['visual'];

/** The little window every step's picture sits in. */
function Frame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'rounded-2xl bg-black/30 p-3 text-[13px] leading-snug ring-1 ring-white/10 backdrop-blur-sm',
        className,
      )}
    >
      {children}
    </div>
  );
}

const Done = ({ children }: { children: React.ReactNode }) => (
  <span className="rounded-pill bg-build/20 text-build inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold">
    <Icon name="check" className="size-3" />
    {children}
  </span>
);

/** 1 · Order: a paid receipt and an account that's open. */
function Order({ v, price }: { v: Visual; price: string }) {
  return (
    <Frame>
      {/* The name and price never break; a long "paid" label (Bangla) drops to its own line */}
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
        <BotMark className="size-8 rounded-lg" />
        <div className="flex-1 whitespace-nowrap">
          <p className="font-medium">Content OS</p>
          <p className="text-ink-soft text-xs">{price}</p>
        </div>
        <span className="shrink-0">
          <Done>{v.paid}</Done>
        </span>
      </div>
      <div className="mt-3 flex items-start gap-2 rounded-xl bg-white/[0.05] px-2.5 py-2">
        <Icon name="user" className="text-spark mt-0.5 size-3.5 shrink-0" />
        <span className="text-ink-soft min-w-0 leading-snug">{v.account}</span>
      </div>
    </Frame>
  );
}

/** 2 · The download: the Content OS zip, ready in the buyer's portal. */
function Github({ v }: { v: Visual }) {
  return (
    <Frame>
      <div className="flex items-center gap-2.5">
        <span className="grid size-8 place-items-center rounded-lg bg-white/10">
          <Icon name="download" className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">content-os.zip</p>
          <span className="rounded-pill text-ink-soft px-1.5 text-[10px] ring-1 ring-white/20">
            {v.private}
          </span>
        </div>
      </div>
      <div className="bg-signal/15 text-signal mt-3 flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold">
        <Icon name="check" className="size-3.5" />
        {v.accepted}
      </div>
    </Frame>
  );
}

/** 3 · One prompt: pasted into Claude, which ticks off the setup. */
function Prompt({ v }: { v: Visual }) {
  return (
    <Frame>
      <div className="flex items-center gap-2">
        <ClaudeMark className="size-4" />
        <span className="text-ink-soft text-xs">Claude</span>
      </div>
      <p className="mt-2 rounded-xl bg-white/[0.06] px-2.5 py-2 font-mono text-[12px]">
        {v.prompt}
        <span className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 bg-current motion-safe:animate-pulse" />
      </p>
      <ul className="mt-2.5 grid gap-1.5">
        {v.setup.map((line) => (
          <li key={line} className="flex items-center gap-2 text-xs">
            <Icon name="check" className="text-build size-3.5 shrink-0" />
            {line}
          </li>
        ))}
      </ul>
    </Frame>
  );
}

/** 4 · Name the channel: you ask, the first video comes back. */
function Channel({ v, ask }: { v: Visual; ask: string }) {
  return (
    <Frame className="grid gap-2">
      <p className="bg-signal ml-auto max-w-[90%] rounded-2xl rounded-br-md px-3 py-1.5 text-[12px] text-white">
        {ask}
      </p>
      <div className="flex max-w-[92%] items-center gap-2.5 rounded-2xl rounded-bl-md bg-white/[0.06] p-2">
        <span className="relative grid aspect-video w-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-[linear-gradient(135deg,#7a4b1e,#2b1a0b_60%,#0e0f0c)]">
          <span className="grid size-5 place-items-center rounded-full bg-white/90 text-[#0E0F0C]">
            <Icon name="play" className="size-2.5" />
          </span>
          <span className="absolute right-1 bottom-0.5 font-mono text-[8px] text-white/80">
            8:42
          </span>
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium">{v.video}</p>
          <Done>{v.ready}</Done>
        </div>
      </div>
    </Frame>
  );
}

/** The picture for step `index` (0–3) of "How it works". */
export function HowVisual({
  index,
  v,
  price,
  ask,
}: {
  index: number;
  v: Visual;
  price: string;
  ask?: string;
}) {
  if (index === 0) return <Order v={v} price={price} />;
  if (index === 1) return <Github v={v} />;
  if (index === 2) return <Prompt v={v} />;
  return <Channel v={v} ask={ask ?? ''} />;
}
