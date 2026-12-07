/* eslint-disable @next/next/no-img-element -- a pre-sized photo */
import { Icon, cn } from '@shimanto/ui';
import type { ClientOsBdCopy } from '@/content/clientos-bd';
import { ClientOsMark, glow } from './parts';

/** Where each scattered message sits over the photo, and how it drifts. */
const SPOTS = [
  'top-[7%] left-[5%] -rotate-3',
  'top-[13%] right-[4%] rotate-2',
  'top-[39%] left-[12%] rotate-1',
  'top-[47%] right-[8%] -rotate-2',
  'bottom-[17%] left-[4%] rotate-2',
  'bottom-[8%] right-[12%] -rotate-1',
];

/**
 * Before and after, in one picture: a team at work with their clients' messages scattered over
 * it (a chat here, a file there, a payment screenshot), then the same work in one portal.
 * Decorative example messages.
 */
export function Scattered({ pain }: { pain: ClientOsBdCopy['pain'] }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_auto_minmax(0,0.8fr)] lg:items-center lg:gap-6">
      <div className="rounded-card relative aspect-[4/5] overflow-hidden ring-1 ring-white/10 sm:aspect-[16/10] lg:aspect-[5/4]">
        <img
          src="/clientos/team.webp"
          alt=""
          width={1200}
          height={800}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover opacity-45 grayscale-[35%]"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(14,15,12,0.25),rgba(14,15,12,0.85))]" />
        <ul aria-label={pain.title} className="absolute inset-0">
          {pain.scattered.map((item, i) => (
            <li
              key={item.app}
              className={cn('absolute max-w-[58%] sm:max-w-[46%]', SPOTS[i % SPOTS.length])}
            >
              <div
                className="rounded-[14px] bg-[#16130f]/85 px-3 py-2 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.9)] ring-1 ring-white/10 backdrop-blur motion-safe:animate-[cos-float_7s_ease-in-out_infinite]"
                style={{ animationDelay: `${-i * 1.3}s` }}
              >
                <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide uppercase">
                  <span className="size-2 rounded-full" style={{ background: item.color }} />
                  <span style={{ color: item.color }}>{item.app}</span>
                </p>
                <p className="mt-0.5 truncate text-[13px] leading-snug text-[#F3EFE4] sm:text-sm">
                  {item.text}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* The turn: an arrow down on phones, across from lg */}
      <div aria-hidden="true" className="grid place-items-center">
        <span className="grid size-12 place-items-center rounded-full bg-white/[0.05] ring-1 ring-white/15">
          <Icon name="arrowRight" className="size-5 rotate-90 text-[#35f58a] lg:rotate-0" />
        </span>
      </div>

      <div className="rounded-card relative overflow-hidden bg-[#16130f] p-6 shadow-[0_40px_100px_-40px_rgba(46,155,247,0.55)] ring-1 ring-[#35f58a]/30 md:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-[radial-gradient(circle,rgba(53,245,138,0.22),transparent_65%)]"
        />
        <div className="relative flex items-center gap-3">
          <ClientOsMark className="size-10 rounded-[12px]" />
          <p className="font-medium">{pain.after}</p>
        </div>
        <ul className="relative mt-6 space-y-3.5">
          {pain.together.map((line) => (
            <li key={line} className="flex items-start gap-3 text-[16px] leading-snug">
              <span
                className={cn(
                  'mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-[#0E0F0C]',
                  glow,
                )}
              >
                <Icon name="check" className="size-3.5" />
              </span>
              {line}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
