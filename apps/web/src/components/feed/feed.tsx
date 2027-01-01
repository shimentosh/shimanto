import { type Accent, Icon, type IconName, accentBg, cn } from '@shimanto/ui';
import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

/*
 * The site's social-feed layout, shared by every page: one centre column with a sticky bar on top
 * ("← Title"), list rows like posts, and a rail on the right on wide screens.
 */

/** The sticky bar at the top of the column: a back arrow, the page title and a short line under it. */
export function FeedBar({
  title,
  subtitle,
  back = '/',
  as: Heading = 'h1',
  children,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Where the arrow goes; `null` for none. */
  back?: string | null;
  /** `p` when the page puts its own h1 lower down. */
  as?: 'h1' | 'p';
  /** Under the title row, inside the bar: tabs. */
  children?: ReactNode;
}) {
  return (
    <div className="bg-canvas/85 border-ink/10 sticky top-16 z-20 border-b backdrop-blur-xl lg:top-0">
      <div className="flex min-h-[53px] items-center gap-4 px-2 py-1.5 sm:gap-6">
        {back && (
          <Link
            href={back}
            aria-label="Back"
            className="hover:bg-ink/[0.06] grid size-10 shrink-0 place-items-center rounded-full transition-colors"
          >
            <Icon name="arrowLeft" className="size-5" />
          </Link>
        )}
        <div className={cn('min-w-0', !back && 'px-2')}>
          <Heading className="truncate text-[20px] leading-tight font-extrabold tracking-[-0.01em]">
            {title}
          </Heading>
          {subtitle && <p className="text-ink-soft truncate text-[13px]">{subtitle}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

/** Tabs under the bar, as links (crawlable), the current one underlined in green. */
export function FeedTabs({
  items,
  current,
  label,
}: {
  items: Array<{ href: string; label: string; count?: number }>;
  current?: string;
  label: string;
}) {
  return (
    <nav aria-label={label} className="flex [scrollbar-width:none] overflow-x-auto">
      {items.map((t) => {
        const active = t.href === current;
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'hover:bg-ink/[0.05] relative shrink-0 grow px-4 py-3.5 text-center text-[15px] whitespace-nowrap transition-colors',
              active ? 'text-ink font-semibold' : 'text-ink-soft',
            )}
          >
            {t.label}
            {t.count !== undefined && t.count > 0 && (
              <span className="ml-1.5 text-[13px] opacity-60">{t.count}</span>
            )}
            {active && (
              <span
                aria-hidden="true"
                className="bg-build absolute bottom-0 left-1/2 h-1 w-12 -translate-x-1/2 rounded-full"
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

/** A short intro under the bar: a line or two, and optional chips or actions. */
export function FeedIntro({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('border-ink/10 border-b px-4 py-4 text-[15px] leading-[1.5]', className)}>
      {children}
    </div>
  );
}

/** A heading inside the column, with an optional link on the right. */
export function FeedHeading({
  id,
  children,
  action,
}: {
  id?: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="border-ink/10 flex items-end justify-between gap-4 border-b px-4 pt-6 pb-3">
      <h2 id={id} className="text-[20px] leading-tight font-extrabold tracking-[-0.01em]">
        {children}
      </h2>
      {action && <div className="text-[15px] font-medium">{action}</div>}
    </div>
  );
}

/** The round coloured icon at the left of a row, in the place of a profile picture. */
export function IconTile({
  icon,
  tone = 'build',
  className,
}: {
  icon: IconName;
  tone?: Accent;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'text-on-world grid size-10 shrink-0 place-items-center rounded-full',
        accentBg[tone],
        className,
      )}
    >
      <Icon name={icon} className="size-[18px]" />
    </span>
  );
}

/** A logo in the place of a profile picture. */
export function LogoTile({ src, alt = '' }: { src: string | StaticImageData; alt?: string }) {
  return (
    <span className="border-ink/10 bg-paper relative block size-10 shrink-0 overflow-hidden rounded-full border">
      <Image src={src} alt={alt} fill sizes="40px" className="object-cover" />
    </span>
  );
}

/** A picture in a row, like a photo in a post. */
export function FeedPicture({
  src,
  alt = '',
  remote,
  className,
}: {
  src: string | StaticImageData;
  alt?: string;
  remote?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'border-ink/10 bg-ink/5 relative mt-3 aspect-[16/9] overflow-hidden rounded-2xl border',
        className,
      )}
    >
      <Image
        src={src}
        alt={alt}
        fill
        unoptimized={remote}
        sizes="(min-width: 640px) 560px, 100vw"
        className="object-cover"
      />
    </div>
  );
}

/** Small rounded labels under a row's text. */
export function FeedChips({ items }: { items: ReactNode[] }) {
  return (
    <ul className="mt-2.5 flex flex-wrap gap-1.5">
      {items.map((item, i) => (
        <li
          key={i}
          className="border-ink/15 text-ink-soft rounded-pill inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-[13px]"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

/**
 * One item in a list, laid out like a post: the tile, a bold title with a meta line, the text
 * and anything under it. The whole row opens `href`.
 */
export function FeedRow({
  href,
  lead,
  title,
  meta,
  text,
  aside,
  external,
  headingLevel: H = 'h3',
  children,
}: {
  href: string;
  lead: ReactNode;
  title: ReactNode;
  meta?: ReactNode;
  text?: ReactNode;
  /** Right of the title: a price, a count. */
  aside?: ReactNode;
  external?: boolean;
  headingLevel?: 'h2' | 'h3';
  children?: ReactNode;
}) {
  return (
    <article className="border-ink/10 hover:bg-ink/[0.02] relative flex gap-3 border-b px-4 py-3 transition-colors">
      {lead}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <H className="text-[15px] leading-snug font-bold">
              <Link
                href={href}
                {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
                className="after:absolute after:inset-0 hover:underline"
              >
                {title}
              </Link>
            </H>
            {meta && <p className="text-ink-soft truncate text-[14px]">{meta}</p>}
          </div>
          {aside && <div className="shrink-0 text-[15px] font-semibold">{aside}</div>}
        </div>
        {text && <p className="mt-1 text-[15px] leading-[1.45]">{text}</p>}
        {children}
      </div>
    </article>
  );
}

/** A quiet block for an empty list. */
export function FeedEmpty({
  title,
  body,
  children,
}: {
  title: string;
  body?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="px-4 py-12 text-center">
      <p className="text-[20px] font-extrabold">{title}</p>
      {body && <p className="text-ink-soft mx-auto mt-1 max-w-sm text-[15px]">{body}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

/** Questions and answers that open one at a time. */
export function FeedFaq({ items }: { items: Array<{ q: string; a: string }> }) {
  return (
    <div>
      {items.map((item) => (
        <details key={item.q} className="border-ink/10 group border-b px-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3.5 text-[15px] font-bold [&::-webkit-details-marker]:hidden">
            {item.q}
            <Icon
              name="chevronDown"
              className="text-ink-soft size-4 shrink-0 transition-transform group-open:rotate-180"
            />
          </summary>
          <p className="text-ink-soft pb-4 text-[15px] leading-[1.5]">{item.a}</p>
        </details>
      ))}
    </div>
  );
}

/** A pill link: solid for the main action, outlined for the rest. */
export function FeedButton({
  href,
  children,
  variant = 'solid',
  external,
}: {
  href: string;
  children: ReactNode;
  variant?: 'solid' | 'outline' | 'green';
  external?: boolean;
}) {
  return (
    <Link
      href={href}
      {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
      className={cn(
        'rounded-pill inline-flex h-9 items-center gap-1.5 px-4 text-[15px] font-bold transition-[opacity,background-color]',
        variant === 'solid' && 'bg-ink text-canvas hover:opacity-90',
        variant === 'green' && 'bg-build text-night hover:opacity-90',
        variant === 'outline' && 'border-ink/25 hover:bg-ink/5 border',
      )}
    >
      {children}
    </Link>
  );
}
