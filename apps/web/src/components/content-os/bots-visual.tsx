/* eslint-disable @next/next/no-img-element -- tiny inline brand marks */
import { Icon, type IconName, cn } from '@shimanto/ui';
import type { ContentOsCopy } from '@/content/content-os';
import { SocialIcon } from '@/components/page/social-icon';
import { BotMark } from './bot-chat';
import { ClaudeMark } from './claude-mark';

type Bots = ContentOsCopy['bots'];

const BRAND = '/content-os/brands';
const AGENTS: Array<{ name: string; mark: 'claude' | string; glow: string }> = [
  { name: 'Grok', mark: `${BRAND}/grok.svg`, glow: 'rgba(243,239,228,0.35)' },
  { name: 'Claude', mark: 'claude', glow: 'rgba(217,119,87,0.55)' },
  { name: 'Codex', mark: `${BRAND}/openai.svg`, glow: 'rgba(61,220,132,0.4)' },
  { name: 'Gemini', mark: `${BRAND}/googlegemini.svg`, glow: 'rgba(46,155,247,0.5)' },
];
const JOB_ICONS: IconName[] = ['search', 'pen', 'mic', 'video', 'play', 'download'];
const PLATFORMS = ['YouTube', 'TikTok', 'Instagram', 'Facebook'] as const;

/** A line between two columns with a dot running along it (down on phones, across from `lg`). */
function Wire({ delay = 0 }: { delay?: number }) {
  return (
    <span
      aria-hidden="true"
      className="relative mx-auto block h-10 w-px shrink-0 bg-gradient-to-b from-white/5 via-white/25 to-white/5 lg:mx-0 lg:h-px lg:w-auto lg:min-w-10 lg:flex-1 lg:bg-gradient-to-r"
    >
      <span
        className="bg-signal absolute top-0 left-1/2 size-1.5 -translate-x-1/2 rounded-full shadow-[0_0_12px_2px_rgba(46,155,247,0.9)] motion-safe:animate-[cos-wire-y_2.2s_linear_infinite] lg:top-1/2 lg:left-0 lg:translate-x-0 lg:-translate-y-1/2 lg:motion-safe:animate-[cos-wire-x_2.2s_linear_infinite]"
        style={{ animationDelay: `${delay}s` }}
      />
    </span>
  );
}

/**
 * Bring your own bot, as a picture: the agents you may already run, the MCP server built into
 * Content OS, and what comes back. Logos do the naming, so the copy stays short.
 */
export function BotsVisual({ copy }: { copy: Bots['visual'] }) {
  return (
    <div className="rounded-card relative isolate overflow-hidden bg-white/[0.03] p-5 ring-1 ring-white/10 md:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 size-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(46,155,247,0.18),transparent_65%)]"
      />
      <div className="flex flex-col lg:flex-row lg:items-center">
        {/* Your bots */}
        <div className="lg:w-[30%]">
          <p className="text-ink-soft mb-3 text-center text-xs font-medium tracking-[0.12em] uppercase lg:text-left">
            {copy.bots}
          </p>
          <ul className="grid grid-cols-2 gap-2.5">
            {AGENTS.map((agent) => (
              <li
                key={agent.name}
                className="flex items-center gap-2.5 rounded-[16px] bg-[#16181a] p-2.5 ring-1 ring-white/10"
              >
                <span
                  className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-[#0E0F0C] ring-1 ring-white/10"
                  style={{ boxShadow: `0 10px 30px -12px ${agent.glow}` }}
                >
                  {agent.mark === 'claude' ? (
                    <ClaudeMark className="size-6" />
                  ) : (
                    <img src={agent.mark} alt="" width={24} height={24} className="size-5" />
                  )}
                </span>
                <span className="truncate text-[15px] font-medium">{agent.name}</span>
              </li>
            ))}
            <li className="text-ink-soft col-span-2 flex items-center justify-center gap-2 rounded-[16px] border border-dashed border-white/15 p-2.5 text-sm">
              <Icon name="plus" className="size-4" />
              {copy.any}
            </li>
          </ul>
        </div>

        <Wire />

        {/* The MCP server inside Content OS */}
        <div className="mx-auto flex flex-col items-center text-center lg:mx-0">
          <span className="rounded-pill bg-signal/15 text-signal ring-signal/30 inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium ring-1">
            <img
              src={`${BRAND}/modelcontextprotocol.svg`}
              alt=""
              width={16}
              height={16}
              className="size-4"
            />
            {copy.server}
          </span>
          <span className="relative mt-4 grid size-28 place-items-center md:size-32">
            <span
              aria-hidden="true"
              className="border-signal/40 absolute inset-0 rounded-[32px] border motion-safe:animate-ping motion-safe:[animation-duration:2.6s]"
            />
            <BotMark className="size-full rounded-[32px] shadow-[0_30px_90px_-20px_rgba(46,155,247,0.8)] ring-white/20" />
          </span>
          <span className="mt-4 text-lg font-medium tracking-[-0.02em]">Content OS</span>
          <span className="text-ink-soft text-sm">{copy.built}</span>
        </div>

        <Wire delay={1.1} />

        {/* What comes back */}
        <div className="lg:w-[32%]">
          <p className="text-ink-soft mb-3 text-center text-xs font-medium tracking-[0.12em] uppercase lg:text-left">
            {copy.does}
          </p>
          <ul className="grid grid-cols-2 gap-2">
            {copy.jobs.map((job, i) => (
              <li
                key={job}
                className={cn(
                  'flex items-center gap-2 rounded-[12px] bg-[#16181a] px-3 py-2.5 text-[15px] ring-1 ring-white/10',
                )}
              >
                <Icon
                  name={JOB_ICONS[i % JOB_ICONS.length]!}
                  className="text-build size-4 shrink-0"
                />
                <span className="truncate">{job}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-center gap-2 lg:justify-start">
            <span className="text-ink-soft text-sm">{copy.back}</span>
            {PLATFORMS.map((platform) => (
              <SocialIcon key={platform} platform={platform} className="size-6" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
