/* eslint-disable @next/next/no-img-element -- pre-sized logos */
import { Icon, type IconName, cn } from '@shimanto/ui';
import type { CSSProperties } from 'react';
import type { ClientOsBnCopy } from '@/content/clientos-bd-bn';

/**
 * Two big pictures on the Bangla ClientOS page: the agency before and after (eight tools that
 * don't talk, then ClientOS beating at the centre with everything wired into it), and a client's
 * whole path from an ad to the next bill. The screens are in English, as the agency's clients see
 * them.
 */

type Tool = { name: string; color: string; icon: IconName; logo?: string; image?: string };

/** A product's own mark (a one-colour SVG), drawn in the current text colour through a mask. */
function BrandMark({ name, className }: { name: string; className?: string }) {
  const mask = `url(/clientos/brands/${name}.svg) center / contain no-repeat`;
  return (
    <span
      aria-hidden="true"
      className={cn('inline-block shrink-0 bg-current', className)}
      style={{ mask, WebkitMask: mask } as CSSProperties}
    />
  );
}

function Stats({
  stats,
  tone,
}: {
  stats: ReadonlyArray<{ value: string; label: string }>;
  tone: 'red' | 'green';
}) {
  return (
    <dl className="grid grid-cols-3 gap-2">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={cn(
            'flex items-baseline justify-center gap-1.5 rounded-[12px] px-2 py-2.5 ring-1',
            tone === 'red'
              ? 'bg-[#f87171]/[0.07] ring-[#f87171]/20'
              : 'bg-[#35f58a]/[0.08] ring-[#35f58a]/25',
          )}
        >
          <dd
            className={cn(
              'text-xl leading-none font-semibold',
              tone === 'red' ? 'text-[#fca5a5]' : 'text-[#8ff7c1]',
            )}
          >
            {stat.value}
          </dd>
          <dt className="text-[13px] text-zinc-300">{stat.label}</dt>
        </div>
      ))}
    </dl>
  );
}

/** Before and after: eight scattered tools, then one heart with everything wired into it. */
export function HeartCompare({ copy, tools }: { copy: ClientOsBnCopy['heart']; tools: Tool[] }) {
  const modules = copy.after.modules;
  return (
    <div className="relative grid gap-4 lg:grid-cols-2 lg:gap-6">
      {/* Before: eight tools, none linked */}
      <div className="relative flex flex-col overflow-hidden rounded-[28px] bg-[linear-gradient(160deg,rgba(248,113,113,0.09),rgba(255,255,255,0.02)_45%)] p-4 ring-1 ring-white/[0.09] md:p-6">
        <p className="mx-auto inline-flex items-center gap-2 rounded-full bg-black/40 px-3 py-1 text-sm ring-1 ring-white/10">
          <span className="grid size-5 place-items-center rounded-full bg-[#f87171] text-white">
            <Icon name="x" className="size-3" />
          </span>
          <strong className="font-semibold text-white">{copy.before.tag}</strong>
          <span className="text-zinc-400">{copy.before.note}</span>
        </p>
        <ul className="mt-5 grid flex-1 grid-cols-2 content-center gap-2.5 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
          {tools.map((tool, i) => (
            <li
              key={tool.name}
              className={cn(
                'relative flex flex-col justify-between gap-2 rounded-[14px] bg-[#111113] p-3 shadow-[0_10px_24px_-12px_rgba(0,0,0,0.9)] ring-1 ring-white/[0.08]',
                ['-rotate-1', 'rotate-1', 'rotate-[0.5deg]', '-rotate-[1.5deg]'][i % 4],
              )}
            >
              <span
                aria-hidden="true"
                className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-[#ef4444] text-[11px] font-bold text-white"
              >
                {'১২৩৪৫৬৭৮'[i]}
              </span>
              <span className="flex flex-col items-start gap-2">
                <span
                  aria-hidden="true"
                  className="grid size-7 shrink-0 place-items-center rounded-[8px] text-white"
                  style={{ background: tool.color }}
                >
                  {tool.image ? (
                    <img src={tool.image} alt="" width={16} height={16} className="size-4" />
                  ) : tool.logo ? (
                    <BrandMark name={tool.logo} className="size-[15px]" />
                  ) : (
                    <Icon name={tool.icon} className="size-[15px]" />
                  )}
                </span>
                <span className="text-[13px] leading-tight font-semibold [overflow-wrap:normal] text-zinc-100">
                  {tool.name}
                </span>
              </span>
              <span className="flex items-center gap-1 text-[11px] leading-none font-medium text-[#f87171]">
                <Icon name="x" className="size-3" />
                {copy.before.linked}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-5">
          <Stats stats={copy.before.stats} tone="red" />
        </div>
      </div>

      {/* "VS" between the two, on the seam */}
      <span
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 z-10 hidden size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gradient-to-br from-[#35f58a] to-[#2E9BF7] text-sm font-black text-[#03140c] shadow-[0_0_40px_rgba(53,245,138,0.5)] ring-4 ring-[#050505] lg:grid"
      >
        VS
      </span>

      {/* After: the heart, beating, every part of the agency wired into it */}
      <div className="relative flex flex-col overflow-hidden rounded-[28px] bg-[radial-gradient(80%_60%_at_50%_45%,rgba(53,245,138,0.16),transparent_70%),linear-gradient(160deg,#04140d,#060a14_60%,#081022)] p-4 ring-1 ring-[#35f58a]/25 md:p-6">
        <p className="mx-auto inline-flex items-center gap-2 rounded-full bg-black/40 px-3 py-1 text-sm ring-1 ring-white/10">
          <span className="grid size-5 place-items-center rounded-full bg-[#35f58a] text-[#03140c]">
            <Icon name="check" className="size-3" />
          </span>
          <strong className="font-semibold text-white">{copy.after.tag}</strong>
          <span className="text-zinc-400">{copy.after.note}</span>
        </p>

        <div className="relative mx-auto my-4 aspect-square w-full max-w-[400px]">
          <svg
            viewBox="0 0 400 400"
            aria-hidden="true"
            className="absolute inset-0 size-full overflow-visible"
          >
            <defs>
              <linearGradient id="clos-heart-wire" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#35f58a" />
                <stop offset="1" stopColor="#2E9BF7" />
              </linearGradient>
            </defs>
            <circle
              cx="200"
              cy="200"
              r="150"
              fill="none"
              stroke="rgba(255,255,255,0.07)"
              strokeDasharray="2 6"
            />
            <circle cx="200" cy="200" r="96" fill="none" stroke="rgba(53,245,138,0.12)" />
            {modules.map((module, i) => {
              const angle = (i / modules.length) * Math.PI * 2 - Math.PI / 2;
              const x = 200 + Math.cos(angle) * 150;
              const y = 200 + Math.sin(angle) * 150;
              return (
                <line
                  key={module.text}
                  x1={x}
                  y1={y}
                  x2="200"
                  y2="200"
                  stroke="url(#clos-heart-wire)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeDasharray="4 8"
                  opacity="0.75"
                  className="motion-safe:animate-[clos-flow_1.1s_linear_infinite]"
                  style={{ animationDelay: `${i * -0.14}s` }}
                />
              );
            })}
          </svg>

          {/* The core: rings spreading from it, and the beat */}
          <div className="absolute top-1/2 left-1/2 size-[34%] -translate-x-1/2 -translate-y-1/2">
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full ring-2 ring-[#35f58a]/50 motion-safe:animate-[clos-ring_2.4s_ease-out_infinite]"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full ring-2 ring-[#2E9BF7]/40 motion-safe:animate-[clos-ring_2.4s_ease-out_1.2s_infinite]"
            />
            <div className="relative grid size-full place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#5ef5a8,#1d9a8a_45%,#1559c4)] shadow-[0_0_60px_rgba(53,245,138,0.55),inset_0_2px_0_rgba(255,255,255,0.45)] motion-safe:animate-[clos-beat_1.6s_ease-in-out_infinite]">
              <span className="flex flex-col items-center gap-1 text-center">
                <span className="grid size-9 place-items-center rounded-[11px] bg-[#0a0a0b] ring-1 ring-white/20 md:size-11 md:rounded-[13px]">
                  <img
                    src="/clientos/mark.svg"
                    alt=""
                    width={40}
                    height={40}
                    className="size-[60%]"
                  />
                </span>
                <span className="text-[11px] leading-tight font-semibold text-[#03140c] md:text-[13px]">
                  {copy.after.core}
                </span>
              </span>
            </div>
          </div>

          {/* The parts of the agency, round the heart */}
          <ul>
            {modules.map((module, i) => {
              const angle = (i / modules.length) * Math.PI * 2 - Math.PI / 2;
              return (
                <li
                  key={module.text}
                  className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full bg-[#0c0c0d] py-1 pr-2.5 pl-1 text-[12px] font-semibold whitespace-nowrap text-white shadow-[0_10px_24px_-10px_rgba(0,0,0,0.9)] ring-1 ring-white/15 md:text-[13px]"
                  style={{
                    left: `${50 + Math.cos(angle) * 37.5}%`,
                    top: `${50 + Math.sin(angle) * 37.5}%`,
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="grid size-6 place-items-center rounded-full bg-gradient-to-br from-[#35f58a]/25 to-[#2E9BF7]/25 text-[#8ff7c1]"
                  >
                    <Icon name={module.icon} className="size-3.5" />
                  </span>
                  {module.text}
                </li>
              );
            })}
          </ul>
        </div>

        <Stats stats={copy.after.stats} tone="green" />
      </div>
    </div>
  );
}

/** A client's whole path: six stages on one glowing line, across on desktop, down on phones. */
export function Journey({ stages }: { stages: ClientOsBnCopy['journey']['stages'] }) {
  const glow = ['#f472b6', '#a78bfa', '#60a5fa', '#22d3ee', '#35f58a', '#facc15'];
  return (
    <ol className="relative grid gap-3 md:grid-cols-6 md:gap-3">
      {/* The line through the stages, with a light running along it */}
      <li
        aria-hidden="true"
        className="pointer-events-none absolute top-[34px] right-[8%] left-[8%] hidden h-px bg-gradient-to-r from-[#f472b6] via-[#60a5fa] to-[#facc15] md:block"
      >
        <span className="absolute top-1/2 left-0 size-2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_14px_3px_rgba(255,255,255,0.8)] motion-safe:animate-[cos-wire-x_3.6s_linear_infinite]" />
      </li>
      <li
        aria-hidden="true"
        className="pointer-events-none absolute top-[34px] bottom-[34px] left-[34px] w-px bg-gradient-to-b from-[#f472b6] via-[#60a5fa] to-[#facc15] md:hidden"
      >
        <span className="absolute top-0 left-1/2 size-2 -translate-x-1/2 rounded-full bg-white shadow-[0_0_14px_3px_rgba(255,255,255,0.8)] motion-safe:animate-[cos-wire-y_3.6s_linear_infinite]" />
      </li>
      {stages.map((stage, i) => (
        <li
          key={stage.title}
          className="relative flex items-center gap-4 md:flex-col md:items-center md:gap-0 md:text-center"
        >
          <span
            aria-hidden="true"
            className="relative z-10 grid size-[68px] shrink-0 place-items-center rounded-[20px] bg-[#0c0c0d]"
            style={{
              color: glow[i],
              border: `1px solid ${glow[i]}88`,
              boxShadow: `0 0 28px -6px ${glow[i]}, inset 0 0 18px -8px ${glow[i]}`,
            }}
          >
            <Icon name={stage.icon} className="size-7" />
          </span>
          <div className="min-w-0 flex-1 rounded-[18px] bg-white/[0.025] p-4 ring-1 ring-white/[0.08] md:mt-4 md:w-full">
            <p className="text-[13px] font-semibold" style={{ color: glow[i] }}>
              {`০${'১২৩৪৫৬'[i]}`}
            </p>
            <h3 className="mt-0.5 text-lg font-semibold text-white">{stage.title}</h3>
            <p className="mt-1 text-[14px] leading-snug text-zinc-400">{stage.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
