import { type Accent, Container, accentBg, cn } from '@shimanto/ui';
import type { ReactNode } from 'react';
import type { SpotName } from '@shimanto/ui';
import { Breadcrumbs, type Crumb } from './breadcrumbs';

export interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  /** The page's accent: the eyebrow dot uses it. */
  world?: Accent;
  crumbs?: Crumb[];
  /** Topic tags shown under the intro. */
  stickers?: string[];
  /** Extra context after the eyebrow, e.g. a count. */
  index?: ReactNode;
  /** Kept for older callers; the compact header no longer draws the spot illustration. */
  art?: SpotName;
  children?: ReactNode;
}

/**
 * Inner-page header, compact: breadcrumbs, a small eyebrow, a ~26px H1, a 15px intro and
 * optional topic chips, closed by a hairline.
 */
export function PageHero({
  eyebrow,
  title,
  intro,
  world = 'build',
  crumbs,
  stickers,
  index,
  children,
}: PageHeroProps) {
  return (
    <section className="pt-24 pb-6 lg:pt-8">
      <Container>
        {crumbs && <Breadcrumbs items={crumbs} />}
        <div className="border-ink/10 min-w-0 border-b pb-5">
          <p className="text-ink-soft mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-medium">
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true" className={cn('size-2 rounded-full', accentBg[world])} />
              {eyebrow}
            </span>
            {index && (
              <>
                <span aria-hidden="true">·</span>
                <span>{index}</span>
              </>
            )}
          </p>
          <h1 className="mt-2 max-w-[30ch] text-[26px] leading-tight font-extrabold tracking-[-0.02em] text-balance">
            {title}
          </h1>
          {intro && (
            <div className="text-ink-soft mt-2 max-w-[60ch] text-[15px] leading-[1.5]">{intro}</div>
          )}
          {stickers && stickers.length > 0 && (
            <ul aria-label="Topics" className="mt-3 flex flex-wrap gap-1.5">
              {stickers.map((sticker) => (
                <li
                  key={sticker}
                  className="border-ink/15 text-ink-soft rounded-pill border px-2.5 py-0.5 text-[13px]"
                >
                  {sticker}
                </li>
              ))}
            </ul>
          )}
          {children && <div className="mt-4">{children}</div>}
        </div>
      </Container>
    </section>
  );
}
