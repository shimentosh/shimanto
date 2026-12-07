import { Icon, type IconName, cn } from '@shimanto/ui';
import type { ClientOsBdCopy } from '@/content/clientos-bd';

const ORANGE = '#35f58a';
// Quiet glass: the cards set the scene and leave the headline as the loudest thing on screen.
const card = 'rounded-[16px] bg-white/[0.04] p-3 ring-1 ring-[#35f58a]/20 backdrop-blur-[2px]';
const label = 'font-mono text-[10px] tracking-[0.14em] text-[#8FD464]/75 uppercase';

function Corner({ className }: { className: string }) {
  return <span className={cn('absolute size-6 border-[#35f58a]/55 md:size-8', className)} />;
}

function Dot({ icon, className }: { icon: IconName; className: string }) {
  return (
    <span
      className={cn(
        'grid size-7 shrink-0 place-items-center rounded-full text-[#0E0F0C]',
        className,
      )}
    >
      <Icon name={icon} className="size-3.5" />
    </span>
  );
}

/**
 * The hero's backdrop: a faint grid, a warm glow, corner brackets around the hero and (on wide
 * screens) small cards on both sides showing a day in the portal: an order coming in, an invoice
 * paid, a brief answered, a client approving, the on-time rate. Decorative example data.
 */
export function HeroBackdrop({ hud }: { hud: ClientOsBdCopy['hud'] }) {
  const bars = [62, 70, 66, 78, 74, 84, 88, 86, 92, 90, 96];
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 select-none">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(53,245,138,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(53,245,138,0.045)_1px,transparent_1px)] [mask-image:radial-gradient(70%_60%_at_50%_35%,black,transparent)] bg-[size:44px_44px]" />
      <div className="absolute -top-40 left-1/2 h-[720px] w-[1200px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(46,155,247,0.16),transparent)]" />
      <div className="absolute top-[34%] left-[38%] h-[520px] w-[700px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(53,245,138,0.08),transparent)]" />
      <div className="absolute top-[30%] left-[64%] h-[520px] w-[700px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(46,155,247,0.08),transparent)]" />

      <div className="absolute inset-x-3 top-[72px] bottom-4 md:inset-x-6 md:top-[88px] md:bottom-6">
        <Corner className="top-0 left-0 rounded-tl-[6px] border-t border-l" />
        <Corner className="top-0 right-0 rounded-tr-[6px] border-t border-r" />
        <Corner className="bottom-0 left-0 rounded-bl-[6px] border-b border-l" />
        <Corner className="right-0 bottom-0 rounded-br-[6px] border-r border-b" />
        <span
          className={cn(
            label,
            'absolute top-2 left-10 hidden items-center gap-2 sm:flex md:left-12',
          )}
        >
          <span className="size-1.5 animate-pulse rounded-full" style={{ background: ORANGE }} />
          {hud.status}
        </span>
        <span
          className={cn(
            label,
            'absolute top-2 right-10 hidden items-center gap-2 sm:flex md:right-12',
          )}
        >
          <Icon name="lock" className="size-3" />
          HTTPS
        </span>
      </div>

      {/* left: an order in, a brief answered */}
      <div className="absolute top-[170px] left-[max(20px,calc(50%-720px))] hidden w-[190px] origin-top-left -rotate-3 space-y-4 opacity-70 min-[1400px]:block">
        <div className={cn(card, 'motion-safe:animate-[cos-float_7s_ease-in-out_infinite]')}>
          <p className={cn(label, 'flex items-center justify-between')}>
            {hud.order.label}
            <span className="size-1.5 rounded-full bg-[#8FD464]" />
          </p>
          <div className="mt-2 flex items-center gap-2.5">
            <Dot icon="cart" className="bg-[#35f58a]" />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-[#F3EFE4]">{hud.order.value}</p>
              <p className="text-[18px] leading-tight font-semibold tracking-[-0.02em] text-[#F3EFE4] tabular-nums">
                {hud.order.amount}
              </p>
            </div>
          </div>
        </div>
        <div
          className={cn(card, 'ml-5 motion-safe:animate-[cos-float_8s_ease-in-out_-3s_infinite]')}
        >
          <p className={label}>{hud.brief.label}</p>
          <p className="mt-1.5 text-[13px] font-medium text-[#F3EFE4]">{hud.brief.value}</p>
          <div className="mt-2 space-y-1.5">
            {[92, 70, 84].map((w, i) => (
              <span
                key={i}
                className="cos-grow block h-1.5 rounded-full bg-white/15"
                style={{ width: `${w}%`, animationDelay: `${400 + i * 160}ms` }}
              />
            ))}
          </div>
        </div>
        <div
          className={cn(
            card,
            'flex items-center gap-2.5 motion-safe:animate-[cos-float_9s_ease-in-out_-5s_infinite]',
          )}
        >
          <Dot icon="chat" className="bg-[#2E9BF7]" />
          <div className="min-w-0">
            <p className="truncate text-[11px] text-[#B9B4A7]">{hud.message.from}</p>
            <p className="text-[12px] leading-snug font-medium text-[#F3EFE4]">
              {hud.message.text}
            </p>
          </div>
        </div>
      </div>

      {/* right: an invoice paid, the on-time rate */}
      <div className="absolute top-[190px] right-[max(20px,calc(50%-720px))] hidden w-[196px] origin-top-right rotate-3 space-y-4 opacity-70 min-[1400px]:block">
        <div className={cn(card, 'motion-safe:animate-[cos-float_7.5s_ease-in-out_-2s_infinite]')}>
          <div className="flex items-center justify-between">
            <p className={label}>{hud.paid.label}</p>
            <span className="rounded-full bg-[#8FD464]/15 px-1.5 py-0.5 font-mono text-[9px] text-[#8FD464]">
              PAID
            </span>
          </div>
          <p className="mt-1.5 flex items-baseline justify-between gap-2">
            <span className="font-mono text-[12px] text-[#B9B4A7]">{hud.paid.value}</span>
            <span className="text-[22px] leading-none font-semibold tracking-[-0.03em] text-[#F3EFE4] tabular-nums">
              {hud.paid.amount}
            </span>
          </p>
        </div>
        <div
          className={cn(card, '-ml-5 motion-safe:animate-[cos-float_8s_ease-in-out_-1s_infinite]')}
        >
          <div className="flex items-center justify-between">
            <p className={label}>{hud.delivered.label}</p>
            <span className="text-sm font-semibold text-[#F3EFE4] tabular-nums">
              {hud.delivered.value}
            </span>
          </div>
          <div className="mt-2.5 flex h-12 items-end gap-[3px]">
            {bars.map((h, i) => (
              <span
                key={i}
                className="cos-rise flex-1 rounded-t-[2px] bg-gradient-to-t from-[#5ee3c0] to-[#35f58a]"
                style={{ height: `${h}%`, animationDelay: `${300 + i * 70}ms` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
