import { Icon, type IconName, cn } from '@shimanto/ui';
import type { ReactNode } from 'react';

/**
 * The portal's card: a bordered surface with an optional header (title, note, actions) and an
 * optional footer strip. Every page groups its content in these so each thing reads as one block.
 */
export function Panel({
  title,
  description,
  icon,
  actions,
  footer,
  children,
  flush = false,
  className,
}: {
  title?: ReactNode;
  description?: ReactNode;
  icon?: IconName;
  actions?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  /** No body padding: for tables and lists that bring their own row spacing. */
  flush?: boolean;
  className?: string;
}) {
  return (
    <section
      className={cn(
        'bg-canvas/40 ring-ink/10 min-w-0 overflow-hidden rounded-[20px] ring-1',
        className,
      )}
    >
      {(title || actions) && (
        <header className="border-ink/10 flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4 md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {icon && (
              <span className="bg-ink/[0.06] grid size-9 shrink-0 place-items-center rounded-xl">
                <Icon name={icon} className="text-ink-soft size-[18px]" />
              </span>
            )}
            <div className="min-w-0">
              {title && (
                <h2 className="text-[17px] leading-tight font-semibold tracking-tight">{title}</h2>
              )}
              {description && <p className="text-ink-soft mt-0.5 text-sm">{description}</p>}
            </div>
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
      )}
      {children !== undefined && children !== null && children !== false && (
        <div className={flush ? 'px-3 py-1 md:px-4' : 'px-5 py-5 md:px-6'}>{children}</div>
      )}
      {footer && (
        <footer className="border-ink/10 bg-ink/[0.025] border-t px-5 py-4 md:px-6">
          {footer}
        </footer>
      )}
    </section>
  );
}

/** A short label + value line for side panels (order number, dates, status). */
export function Facts({
  items,
}: {
  items: Array<{ label: string; value: ReactNode } | null | false>;
}) {
  return (
    <dl className="grid gap-3 text-[15px]">
      {items.filter(Boolean).map((item) => {
        const { label, value } = item as { label: string; value: ReactNode };
        return (
          <div key={label} className="flex items-center justify-between gap-4">
            <dt className="text-ink-soft">{label}</dt>
            <dd className="min-w-0 text-right font-medium">{value}</dd>
          </div>
        );
      })}
    </dl>
  );
}
