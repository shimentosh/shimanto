import { type Accent, Container, accentBg, cn } from '@shimanto/ui';
import type { ReactNode } from 'react';
import { Breadcrumbs, type Crumb } from './breadcrumbs';

const glow: Record<Accent, string> = {
  build: 'rgb(143 212 100 / 0.26)',
  create: 'rgb(255 112 89 / 0.28)',
  spark: 'rgb(244 227 17 / 0.22)',
  signal: 'rgb(46 155 247 / 0.28)',
  idea: 'rgb(230 195 245 / 0.26)',
};

/**
 * Compact page header: breadcrumbs, a small kicker with a world dot, the H1 and a short intro,
 * closed by a hairline. Optional `children` render under the rule (stats, filters). Sized like
 * the feed pages: a ~26px title and 15px text, nothing display-sized.
 */
export function Masthead({
  crumbs,
  kicker,
  world = 'build',
  title,
  intro,
  children,
}: {
  crumbs: Crumb[];
  kicker: ReactNode;
  world?: Accent;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="pt-24 pb-6 lg:pt-8">
      <Container>
        <Breadcrumbs items={crumbs} />
        <div className="border-ink/10 mt-5 border-b pb-5">
          <p className="text-ink-soft flex items-center gap-2 text-[13px] font-medium">
            <span aria-hidden="true" className={cn('size-2 rounded-full', accentBg[world])} />
            {kicker}
          </p>
          <h1 className="mt-2 text-[26px] leading-tight font-extrabold tracking-[-0.02em] text-balance">
            {title}
          </h1>
          {intro && (
            <p className="text-ink-soft mt-2 max-w-[60ch] text-[15px] leading-[1.5]">{intro}</p>
          )}
        </div>
        {children && <div className="mt-5">{children}</div>}
      </Container>
    </header>
  );
}

/** Closing call to action: a dark card with a world-coloured glow, a heading and actions. */
export function CtaBand({
  eyebrow,
  title,
  body,
  world = 'build',
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  body?: ReactNode;
  world?: Accent;
  children: ReactNode;
}) {
  return (
    <div
      className="bg-night text-cream flex flex-col items-start justify-between gap-4 rounded-2xl p-5 ring-1 ring-white/10 sm:flex-row sm:items-center"
      style={{
        backgroundImage: `radial-gradient(120% 140% at 100% 0%, ${glow[world]}, transparent 55%)`,
      }}
    >
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-white/60">{eyebrow}</p>
        <h2 className="mt-1 text-[20px] leading-tight font-extrabold tracking-[-0.01em]">
          {title}
        </h2>
        {body && <p className="mt-1 text-[15px] text-white/70">{body}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

/** Pill links styled for the dark CtaBand. */
export const ctaPrimary =
  'bg-cream text-night rounded-pill inline-flex h-9 items-center gap-1.5 px-4 text-[15px] font-bold transition-opacity hover:opacity-90';
export const ctaSecondary =
  'rounded-pill inline-flex h-9 items-center px-4 text-[15px] font-bold ring-1 ring-white/20 transition-colors hover:bg-white/10';
