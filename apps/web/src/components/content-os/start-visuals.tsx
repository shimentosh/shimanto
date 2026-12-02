import { Icon, cn } from '@shimanto/ui';
import type { StartVisuals } from '@/content/content-os/start';
import { BotMark } from './bot-chat';

/**
 * Drawn pictures for the "Start here" steps: what the buyer will see at each step, made in code
 * (no screenshots, so nothing goes stale when an app changes its look). Decorative: the step's
 * text says the same in words.
 */

function Frame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'rounded-[20px] bg-black/35 p-4 text-[13px] leading-snug ring-1 ring-white/10 backdrop-blur-sm',
        className,
      )}
    >
      {children}
    </div>
  );
}

const Done = ({ children }: { children: React.ReactNode }) => (
  <span className="rounded-pill bg-build/20 text-build inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap">
    <Icon name="check" className="size-3" />
    {children}
  </span>
);

const Arrow = () => (
  <div className="text-ink-soft/60 grid place-items-center py-1">
    <Icon name="chevronDown" className="size-4" />
  </div>
);

/** A folder drawn in CSS: a tab on top of a rounded body. */
function Folder({ label, tone = 'signal' }: { label: string; tone?: 'signal' | 'idea' }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative h-14 w-[72px]">
        <span
          className={cn(
            'absolute top-0 left-1 h-3 w-7 rounded-t-md',
            tone === 'signal' ? 'bg-signal/70' : 'bg-idea/70',
          )}
        />
        <span
          className={cn(
            'absolute inset-x-0 top-2 bottom-0 rounded-lg shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]',
            tone === 'signal' ? 'bg-signal' : 'bg-idea',
          )}
        />
      </div>
      <span className="font-mono text-xs">{label}</span>
    </div>
  );
}

/** 1 · Download: the sign-in code by email, then the zip in Downloads. */
function Download({ v }: { v: StartVisuals['download'] }) {
  const code = '482913';
  return (
    <Frame className="grid gap-1">
      <div className="flex items-center gap-2.5 rounded-[14px] bg-white/[0.06] p-2.5">
        <span className="bg-signal/20 text-signal grid size-8 shrink-0 place-items-center rounded-lg">
          <Icon name="mail" className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="text-ink-soft text-[11px]">{v.from}</p>
          <p className="truncate text-xs font-medium">
            {code} {v.subject}
          </p>
        </div>
      </div>
      <div className="mt-2 flex justify-center gap-1.5">
        {code.split('').map((d, i) => (
          <span
            key={i}
            className="grid h-9 w-7 place-items-center rounded-lg bg-white/[0.08] font-mono text-base font-semibold ring-1 ring-white/15"
          >
            {d}
          </span>
        ))}
      </div>
      <Arrow />
      <div className="rounded-[14px] bg-white/[0.06] p-2.5">
        <p className="text-ink-soft mb-2 text-[11px]">{v.downloads}</p>
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/10">
            <Icon name="archive" className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-mono text-xs">content-os-….zip</p>
            <p className="text-ink-soft text-[11px]">{v.version}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#F3EFE4] px-2.5 py-1.5 text-[11px] font-semibold text-[#141618]">
            <Icon name="download" className="size-3" />
            {v.download}
          </span>
        </div>
      </div>
    </Frame>
  );
}

/** 2 · Unzip: the zip becomes one content-os folder, kept in Documents. */
function Unzip({ v }: { v: StartVisuals['unzip'] }) {
  return (
    <Frame className="grid gap-2">
      <div className="flex items-center justify-center gap-4 py-2">
        <div className="flex flex-col items-center gap-2">
          <span className="grid h-14 w-12 place-items-center rounded-lg bg-white/10 ring-1 ring-white/15">
            <Icon name="archive" className="size-6" />
          </span>
          <span className="font-mono text-xs">.zip</span>
        </div>
        <Icon name="arrowRight" className="text-ink-soft size-5" />
        <Folder label="content-os" />
      </div>
      <div className="text-ink-soft flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.05] px-3 py-2 font-mono text-[11px]">
        <Icon name="home" className="size-3.5" />
        <span>{v.where}</span>
        <Icon name="chevronRight" className="size-3" />
        <span className="text-[#F3EFE4]">content-os</span>
      </div>
    </Frame>
  );
}

/** 3 · Inside the AI app (any of the three): the folder picked, a box for the prompt. */
export function AppWindow({
  v,
  app,
  mark,
}: {
  v: StartVisuals['app'];
  app: string;
  /** The app's logo, shown in the title bar. */
  mark?: React.ReactNode;
}) {
  return (
    <Frame className="p-0">
      <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
        <span className="text-ink-soft ml-2 inline-flex items-center gap-1.5 text-xs">
          {mark}
          {app}
        </span>
      </div>
      <div className="grid gap-2.5 p-3">
        <div className="flex items-center gap-2">
          <span className="text-ink-soft inline-flex items-center gap-1.5 rounded-lg bg-white/[0.06] px-2.5 py-1.5 text-xs">
            <Icon name="plus" className="size-3" />
            {v.openFolder}
          </span>
          <Icon name="arrowRight" className="text-ink-soft size-3.5" />
          <span className="bg-signal/20 text-signal ring-signal/40 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-xs ring-1">
            <span className="bg-signal inline-block h-2.5 w-3.5 rounded-[3px]" />
            content-os
          </span>
        </div>
        <div className="flex items-center gap-2 rounded-[14px] bg-white/[0.06] px-3 py-2.5 ring-1 ring-white/10">
          <span className="text-ink-soft min-w-0 flex-1 truncate text-xs">
            {v.placeholder}
            <span className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-0.5 bg-[#F3EFE4] motion-safe:animate-pulse" />
          </span>
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#F3EFE4] text-[#141618]">
            <Icon name="send" className="size-3.5" />
          </span>
        </div>
      </div>
    </Frame>
  );
}

/** 4 · Setup: you paste the prompt, it asks once, ticks off the tools, starts the Studio. */
function Setup({ v }: { v: StartVisuals['setup'] }) {
  return (
    <Frame className="grid gap-2">
      <p className="bg-signal ml-auto max-w-[88%] rounded-2xl rounded-br-md px-3 py-1.5 text-[12px] text-white">
        {v.ask}
      </p>
      <div className="flex max-w-[92%] items-start gap-2 rounded-2xl rounded-bl-md bg-white/[0.06] px-3 py-2">
        <BotMark className="size-5 shrink-0 rounded-full text-[8px]" />
        <span className="text-xs">{v.question}</span>
      </div>
      <p className="bg-signal ml-auto rounded-2xl rounded-br-md px-3 py-1 text-[12px] text-white">
        {v.yes}
      </p>
      <ul className="grid gap-1.5 rounded-2xl bg-white/[0.04] px-3 py-2.5">
        {v.checks.map((line) => (
          <li key={line} className="flex items-center gap-2 text-xs">
            <Icon name="check" className="text-build size-3.5 shrink-0" />
            {line}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/[0.06] px-3 py-2">
        <Done>{v.ready}</Done>
        <span className="text-signal inline-flex items-center gap-1 font-mono text-[11px] underline underline-offset-2">
          localhost:3000/studio
          <Icon name="external" className="size-3" />
        </span>
      </div>
    </Frame>
  );
}

/** 5 · The page: a brand card with its logo, colours and what it learned about you. */
function Page({ v }: { v: StartVisuals['page'] }) {
  return (
    <Frame className="grid gap-3">
      <div className="flex items-center gap-3">
        <span className="bg-create grid size-11 shrink-0 place-items-center rounded-full text-lg font-semibold text-white">
          {v.initial}
        </span>
        <div className="min-w-0">
          <p className="truncate font-medium">{v.name}</p>
          <div className="mt-1 flex gap-1">
            {['bg-create', 'bg-spark', 'bg-[#F3EFE4]'].map((c) => (
              <span key={c} className={cn('size-3.5 rounded-full ring-1 ring-white/20', c)} />
            ))}
          </div>
        </div>
      </div>
      <dl className="grid gap-1.5 rounded-2xl bg-white/[0.04] p-3">
        {v.rows.map(([k, val]) => (
          <div key={k} className="flex items-baseline justify-between gap-3 text-xs">
            <dt className="text-ink-soft shrink-0">{k}</dt>
            <dd className="truncate text-right font-medium">{val}</dd>
          </div>
        ))}
      </dl>
      <div className="flex justify-end">
        <Done>{v.ready}</Done>
      </div>
    </Frame>
  );
}

/** 6 · The video: a 9:16 thumbnail, the steps it ran, then render and export. */
function Video({ v }: { v: StartVisuals['video'] }) {
  return (
    <Frame className="flex gap-3">
      <div className="relative aspect-[9/16] w-[92px] shrink-0 overflow-hidden rounded-xl bg-[linear-gradient(160deg,#c2611b,#5a2a0c_55%,#140b05)]">
        <span className="absolute inset-x-2 top-3 text-[10px] leading-tight font-semibold text-white drop-shadow">
          {v.title}
        </span>
        <span className="absolute top-1/2 left-1/2 grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#0E0F0C]">
          <Icon name="play" className="size-3.5" />
        </span>
        <span className="absolute right-1.5 bottom-1 font-mono text-[9px] text-white/85">0:45</span>
      </div>
      <div className="grid min-w-0 flex-1 content-start gap-2">
        <ul className="grid gap-1">
          {v.steps.map((step) => (
            <li key={step} className="flex items-center gap-1.5 text-xs">
              <Icon name="check" className="text-build size-3.5 shrink-0" />
              {step}
            </li>
          ))}
        </ul>
        <span className="inline-flex w-fit items-center gap-1 rounded-lg bg-[#F3EFE4] px-2.5 py-1.5 text-[11px] font-semibold text-[#141618]">
          <Icon name="play" className="size-3" />
          {v.final}
        </span>
        <Done>{v.exported}</Done>
        <div className="flex flex-wrap gap-1">
          {v.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-pill text-ink-soft px-2 py-0.5 text-[10px] ring-1 ring-white/15"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </Frame>
  );
}

/** 7 · Every day: three ideas, each with its reason; you pick one. */
function Daily({ v }: { v: StartVisuals['daily'] }) {
  return (
    <Frame className="grid gap-2">
      {v.ideas.map((idea, i) => (
        <div
          key={idea.title}
          className={cn(
            'flex items-center gap-2.5 rounded-[14px] p-2.5',
            i === 0 ? 'bg-signal/15 ring-signal/40 ring-1' : 'bg-white/[0.05]',
          )}
        >
          <span className="text-ink-soft font-mono text-[11px]">{i + 1}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium">{idea.title}</p>
            <p className="text-ink-soft truncate text-[11px]">{idea.why}</p>
          </div>
          {i === 0 && (
            <span className="shrink-0 rounded-lg bg-[#F3EFE4] px-2 py-1 text-[11px] font-semibold text-[#141618]">
              {v.pick}
            </span>
          )}
        </div>
      ))}
    </Frame>
  );
}

const pictures: Record<string, (v: StartVisuals) => React.ReactNode> = {
  download: (v) => <Download v={v.download} />,
  unzip: (v) => <Unzip v={v.unzip} />,
  setup: (v) => <Setup v={v.setup} />,
  page: (v) => <Page v={v.page} />,
  video: (v) => <Video v={v.video} />,
  daily: (v) => <Daily v={v.daily} />,
};

/** Whether a step has a picture beside its text (the AI step draws one inside each tab). */
export const hasStartVisual = (step: string) => step in pictures;

/** The picture for a step, or null when it has none. */
export function StartVisual({ step, v }: { step: string; v: StartVisuals }) {
  return pictures[step]?.(v) ?? null;
}
