/* eslint-disable @next/next/no-img-element -- remote screenshots, sized by their box */
import { Icon, type IconName, cn } from '@shimanto/ui';
import type { ReactNode } from 'react';

/**
 * The free live demo, as the call itself: a video call with ClientOS shared on screen, the
 * presenter's and the visitor's tiles, and the call's controls. A picture of what booking gets
 * them, not a real meeting app.
 */
export function CallMock({
  screen,
  title,
  presenting,
  host,
  className,
}: {
  /** The screenshot being shared. */
  screen: string;
  /** The call's name, e.g. "ClientOS live demo". */
  title: string;
  /** The line on the shared screen, e.g. "ClientOS team is presenting". */
  presenting: string;
  /** The person presenting: their name and their face. */
  host: { name: string; face: ReactNode };
  className?: string;
}) {
  return (
    <figure
      aria-hidden="true"
      className={cn(
        'relative overflow-hidden rounded-[24px] bg-[#0b0b0d] p-2.5 shadow-[0_40px_100px_-40px_rgba(116,211,156,0.35),inset_0_1px_0_rgba(255,255,255,0.08)] ring-1 ring-white/10 md:rounded-[28px] md:p-3',
        className,
      )}
    >
      {/* The call's bar: live, its name, the time on the call */}
      <div className="flex items-center gap-2 px-1.5 pt-0.5 pb-2.5 md:pb-3">
        <span className="niche-latin inline-flex items-center gap-1.5 rounded-full bg-[#ff4d4f]/[0.14] px-2 py-0.5 text-[10px] font-semibold tracking-[0.08em] text-[#ff7b7d] uppercase ring-1 ring-[#ff4d4f]/25">
          <span className="size-1.5 animate-pulse rounded-full bg-[#ff4d4f] motion-reduce:animate-none" />
          Live
        </span>
        <span className="truncate text-[13px] font-medium text-white/80">{title}</span>
        <span className="niche-latin ml-auto text-[12px] text-white/40 tabular-nums">12:48</span>
      </div>

      {/* The shared screen */}
      <div className="relative overflow-hidden rounded-[14px] ring-1 ring-white/10 md:rounded-[16px]">
        <img
          src={screen}
          alt=""
          width={1600}
          height={1000}
          loading="lazy"
          className="block aspect-[16/10] w-full object-cover object-top"
        />
        <span className="absolute top-2 left-2 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-2 py-0.5 text-[10px] text-white/85 ring-1 ring-white/10 backdrop-blur md:top-2.5 md:left-2.5 md:px-2.5 md:py-1 md:text-[11px]">
          <Icon name="monitor" className="size-3 text-[#74d39c]" />
          {presenting}
        </span>

        {/* The two people on the call, over the corner of the screen */}
        <div className="absolute right-2 bottom-2 flex gap-1.5 md:right-2.5 md:bottom-2.5 md:gap-2">
          <Person label="You" initials="YO" />
          <Person label={host.name} face={host.face} speaking />
        </div>
      </div>

      {/* The call's controls */}
      <div className="flex items-center justify-center gap-2 pt-3 pb-0.5">
        {(['mic', 'video', 'monitor', 'chat'] satisfies IconName[]).map((name) => (
          <span
            key={name}
            className={cn(
              'grid size-9 place-items-center rounded-full ring-1',
              name === 'monitor'
                ? 'bg-[#74d39c]/15 text-[#74d39c] ring-[#74d39c]/30'
                : 'bg-white/[0.06] text-white/70 ring-white/10',
            )}
          >
            <Icon name={name} className="size-4" />
          </span>
        ))}
        <span className="grid h-9 w-12 place-items-center rounded-full bg-[#ff4d4f] text-white">
          <svg viewBox="0 0 24 24" className="size-4 rotate-[135deg]" fill="currentColor">
            <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z" />
          </svg>
        </span>
      </div>
    </figure>
  );
}

function Person({
  label,
  initials,
  face,
  speaking = false,
}: {
  label: string;
  initials?: string;
  face?: ReactNode;
  speaking?: boolean;
}) {
  return (
    <span
      className={cn(
        'relative grid h-[46px] w-[62px] place-items-center rounded-[9px] bg-[#17171b]/95 ring-1 backdrop-blur md:h-[72px] md:w-[96px] md:rounded-[10px]',
        speaking
          ? 'shadow-[0_0_0_2px_rgba(116,211,156,0.9),0_0_24px_-4px_rgba(116,211,156,0.8)] ring-transparent'
          : 'ring-white/15',
      )}
    >
      {face ? (
        face
      ) : (
        <span className="niche-latin grid size-6 place-items-center rounded-full bg-[#2a2a31] text-[9px] font-semibold text-white/80 md:size-9 md:text-[11px]">
          {initials}
        </span>
      )}
      <span className="absolute bottom-0.5 left-1.5 text-[8px] font-medium text-white/70 md:bottom-1 md:text-[10px]">
        {label}
      </span>
      {speaking && (
        <span className="absolute top-1.5 right-1.5 flex h-2.5 items-end gap-[2px]">
          {[0, 1, 2].map((bar) => (
            <span
              key={bar}
              className="w-[2px] origin-bottom animate-[call-talk_0.9s_ease-in-out_infinite] rounded-full bg-[#74d39c] motion-reduce:animate-none"
              style={{ height: '100%', animationDelay: `${bar * 0.15}s` }}
            />
          ))}
        </span>
      )}
    </span>
  );
}
