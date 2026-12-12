import { Icon, type IconName } from '@shimanto/ui';
import { BrowserBar } from '../order-mock';

/**
 * The closing panel's picture: the agency's own client portal as a client sees it once it is
 * live, the "after" of the page's story. In English with USD, the way a client abroad would see
 * it; the agency, client, orders and amounts are example data.
 */
export function FinalPortal() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-[560px] select-none">
      <div className="absolute -inset-8 -z-10 rounded-[48px] bg-[radial-gradient(60%_60%_at_50%_50%,rgba(53,245,138,0.22),transparent_70%)] blur-2xl" />

      <div className="overflow-hidden rounded-[20px] bg-[#0a0a0b] text-left shadow-[0_50px_100px_-40px_rgba(0,0,0,0.95)] ring-1 ring-white/15">
        <BrowserBar url="portal.youragency.com" />
        <div className="p-4 md:p-5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className="grid size-7 place-items-center rounded-[8px] bg-gradient-to-br from-[#35f58a] to-[#2E9BF7] text-[13px] font-bold text-[#03140c]">
                A
              </span>
              <span className="text-[14px] font-semibold text-white">Your Agency</span>
            </span>
            <span className="grid size-7 place-items-center rounded-full bg-[#a78bfa]/20 text-[11px] font-semibold text-[#c4b5fd]">
              NW
            </span>
          </div>

          <p className="mt-4 text-[18px] font-semibold text-white md:text-[20px]">
            Welcome back, Northwind
          </p>
          <p className="text-[12.5px] text-zinc-400">Your projects, files and invoices</p>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <Stat value="2" label="Active orders" />
            <Stat value="$0" label="Due" />
            <Stat value="1" label="New message" tone="#2E9BF7" />
          </div>

          <ul className="mt-3 grid gap-2">
            <Row
              icon="check"
              tone="#35f58a"
              title="Order #1042 · Brand identity"
              state="Delivered"
            />
            <Row
              icon="megaphone"
              tone="#2E9BF7"
              title="Order #1043 · Facebook Ads"
              state="In progress"
              progress={62}
            />
            <Row icon="receipt" tone="#35f58a" title="INV-0142 · $1,200" state="Paid" />
          </ul>

          <div className="mt-3 flex items-start gap-2">
            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#35f58a] to-[#2E9BF7] text-[10px] font-bold text-[#03140c]">
              A
            </span>
            <span className="rounded-[12px] rounded-tl-[4px] bg-white/[0.06] px-3 py-2 text-[12.5px] text-zinc-200 ring-1 ring-white/10">
              Your files are ready, take a look
            </span>
          </div>
        </div>
      </div>

      {/* The one floating note: the portal is live */}
      <span className="absolute -top-4 -left-2 flex items-center gap-2 rounded-full bg-[#0b1a12] py-1.5 pr-3.5 pl-1.5 text-[12.5px] font-semibold text-[#9ff7c8] shadow-[0_12px_30px_-10px_rgba(53,245,138,0.6)] ring-1 ring-[#35f58a]/40 md:-left-5">
        <span className="grid size-6 place-items-center rounded-full bg-[#35f58a] text-[#03140c]">
          <Icon name="check" className="size-3.5" />
        </span>
        Your portal is live
      </span>
    </div>
  );
}

function Stat({ value, label, tone }: { value: string; label: string; tone?: string }) {
  return (
    <span className="rounded-[12px] bg-white/[0.04] px-3 py-2.5 ring-1 ring-white/[0.08]">
      <span
        className="block text-[18px] leading-none font-semibold"
        style={{ color: tone ?? '#fff' }}
      >
        {value}
      </span>
      <span className="mt-1 block truncate text-[11px] text-zinc-400">{label}</span>
    </span>
  );
}

function Row({
  icon,
  tone,
  title,
  state,
  progress,
}: {
  icon: IconName;
  tone: string;
  title: string;
  state: string;
  progress?: number;
}) {
  return (
    <li className="rounded-[12px] bg-white/[0.04] px-3 py-2.5 ring-1 ring-white/[0.08]">
      <span className="flex items-center gap-2.5">
        <span
          className="grid size-7 shrink-0 place-items-center rounded-[8px]"
          style={{ background: `${tone}22`, color: tone }}
        >
          <Icon name={icon} className="size-3.5" />
        </span>
        <span className="min-w-0 flex-1 truncate text-[13px] text-zinc-100">{title}</span>
        <span
          className="shrink-0 rounded-full px-2 text-[11px] leading-[1.8] font-semibold"
          style={{ background: `${tone}26`, color: tone }}
        >
          {state}
        </span>
      </span>
      {progress !== undefined && (
        <span className="mt-2 ml-[38px] block h-1 overflow-hidden rounded-full bg-white/10">
          <span
            className="block h-full rounded-full bg-gradient-to-r from-[#2E9BF7] to-[#35f58a]"
            style={{ width: `${progress}%` }}
          />
        </span>
      )}
    </li>
  );
}
