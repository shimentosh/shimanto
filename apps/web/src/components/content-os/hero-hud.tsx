/* eslint-disable @next/next/no-img-element -- small pre-sized posters */
import { Icon, cn } from '@shimanto/ui';
import type { ContentOsCopy } from '@/content/content-os';
import { SocialIcon } from '@/components/page/social-icon';

type Mock = ContentOsCopy['shift']['mock'];

const NEON = '#35f58a';
// Quiet glass: the cards set the scene and leave the headline as the loudest thing on screen.
const hudCard = 'rounded-[16px] bg-white/[0.035] p-3 ring-1 ring-[#35f58a]/15 backdrop-blur-[2px]';
const hudLabel = 'font-mono text-[10px] tracking-[0.14em] text-[#35f58a]/70 uppercase';

/** A corner bracket of the frame. */
function Corner({ className }: { className: string }) {
  return <span className={cn('absolute size-6 border-[#35f58a]/60 md:size-8', className)} />;
}

/**
 * The hero's backdrop, in the film's own "system online" look: a faint grid, corner brackets and
 * readouts around the whole hero, and (on wide screens) small example cards on both sides showing
 * what daily posting does: a video rendering, followers and views climbing, a streak. Decorative;
 * the numbers are the same labelled example the growth section uses.
 */
export function HeroHud({ mock, poster }: { mock: Mock; poster?: string }) {
  const bars = [14, 18, 16, 24, 22, 31, 38, 36, 49, 58, 70, 84, 100];
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 select-none">
      {/* grid + glow */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(53,245,138,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(53,245,138,0.045)_1px,transparent_1px)] [mask-image:radial-gradient(70%_60%_at_50%_35%,black,transparent)] bg-[size:44px_44px]" />
      <div className="absolute -top-40 left-1/2 h-[720px] w-[1200px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(46,155,247,0.22),transparent)]" />
      <div className="absolute top-[30%] left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(53,245,138,0.08),transparent)]" />

      {/* the frame around the whole hero */}
      <div className="absolute inset-x-3 top-[72px] bottom-4 md:inset-x-6 md:top-[88px] md:bottom-6">
        <Corner className="top-0 left-0 rounded-tl-[6px] border-t border-l" />
        <Corner className="top-0 right-0 rounded-tr-[6px] border-t border-r" />
        <Corner className="bottom-0 left-0 rounded-bl-[6px] border-b border-l" />
        <Corner className="right-0 bottom-0 rounded-br-[6px] border-r border-b" />
        <span
          className={cn(
            hudLabel,
            'absolute top-2 left-10 hidden items-center gap-2 sm:flex md:left-12',
          )}
        >
          <span className="size-1.5 animate-pulse rounded-full" style={{ background: NEON }} />
          CONTENT_OS // SYSTEM ONLINE
        </span>
        <span
          className={cn(
            hudLabel,
            'absolute top-2 right-10 hidden items-center gap-2 sm:flex md:right-12',
          )}
        >
          <span className="size-1.5 animate-pulse rounded-full bg-[#ff4d3d]" />
          REC
        </span>
      </div>

      {/* left: a video being made, followers climbing */}
      <div className="absolute top-[170px] left-[max(20px,calc(50%-720px))] hidden w-[176px] origin-top-left -rotate-3 space-y-4 opacity-60 min-[1400px]:block">
        <div className={cn(hudCard, 'motion-safe:animate-[cos-float_7s_ease-in-out_infinite]')}>
          <p className={cn(hudLabel, 'flex items-center justify-between')}>
            Rendering
            <SocialIcon platform="Instagram" className="size-4 rounded-full" />
          </p>
          <div className="relative mt-2 overflow-hidden rounded-[10px]">
            {poster && (
              <img
                src={poster}
                alt=""
                width={360}
                height={450}
                className="aspect-[4/5] w-full object-cover"
              />
            )}
            <span className="absolute right-1.5 bottom-1.5 grid size-6 place-items-center rounded-full bg-black/60 text-white">
              <Icon name="play" className="size-3" />
            </span>
          </div>
          <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-white/10">
            <span
              className="block h-full origin-left rounded-full motion-safe:animate-[cos-render_5s_ease-in-out_infinite]"
              style={{ background: NEON }}
            />
          </div>
        </div>
        <div
          className={cn(
            hudCard,
            'ml-4 motion-safe:animate-[cos-float_8s_ease-in-out_-3s_infinite]',
          )}
        >
          <p className={cn(hudLabel, 'flex items-center justify-between')}>
            {mock.subs}
            <SocialIcon platform="YouTube" className="size-4 rounded-full" />
          </p>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="text-[22px] leading-none font-semibold tracking-[-0.03em] text-[#F3EFE4] tabular-nums">
              48.6K
            </span>
            <span className="text-sm font-semibold" style={{ color: NEON }}>
              {mock.subsGrowth}
            </span>
          </p>
        </div>
      </div>

      {/* right: views climbing, a milestone, the streak */}
      <div className="absolute top-[190px] right-[max(20px,calc(50%-720px))] hidden w-[184px] origin-top-right rotate-3 space-y-4 opacity-60 min-[1400px]:block">
        <div
          className={cn(hudCard, 'motion-safe:animate-[cos-float_7.5s_ease-in-out_-2s_infinite]')}
        >
          <div className="flex items-center justify-between">
            <p className={hudLabel}>{mock.views}</p>
            <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[9px] text-[#B9B4A7]">
              {mock.example}
            </span>
          </div>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="text-[22px] leading-none font-semibold tracking-[-0.03em] text-[#F3EFE4]">
              1.2M
            </span>
            <span className="text-sm font-semibold" style={{ color: NEON }}>
              {mock.viewsGrowth}
            </span>
          </p>
          <div className="mt-2.5 flex h-12 items-end gap-[3px]">
            {bars.map((h, i) => (
              <span
                key={i}
                className="cos-rise flex-1 rounded-t-[2px] bg-gradient-to-t from-[#2E9BF7] to-[#35f58a]"
                style={{ height: `${h}%`, animationDelay: `${300 + i * 70}ms` }}
              />
            ))}
          </div>
        </div>
        <div
          className={cn(
            hudCard,
            '-ml-4 flex items-center gap-2.5 motion-safe:animate-[cos-float_9s_ease-in-out_-4s_infinite]',
          )}
        >
          <SocialIcon platform={mock.toasts[0].platform} className="size-7 shrink-0 rounded-full" />
          <p className="text-[12px] leading-snug font-medium text-[#F3EFE4]">
            {mock.toasts[0].text}
          </p>
        </div>
        <div className={cn(hudCard, 'motion-safe:animate-[cos-float_8s_ease-in-out_-1s_infinite]')}>
          <div className="flex items-center justify-between">
            <p className={hudLabel}>{mock.posted}</p>
            <span className="text-sm font-semibold text-[#F3EFE4] tabular-nums">
              {mock.postedValue}
            </span>
          </div>
          <div className="mt-2 grid grid-cols-10 gap-1">
            {Array.from({ length: 30 }, (_, i) => (
              <span
                key={i}
                className="cos-rise aspect-square rounded-[3px]"
                style={{
                  background: NEON,
                  opacity: 0.35 + (i / 30) * 0.65,
                  animationDelay: `${i * 35}ms`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
