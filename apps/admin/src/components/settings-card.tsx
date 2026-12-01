import { cn } from '@shimanto/ui';
import type { ReactNode } from 'react';

/**
 * One block of a settings tab (a provider, a form, a list): a bordered card with its title and
 * status on top, so each integration reads as its own unit instead of one long page.
 */
export function SettingsCard({
  title,
  description,
  actions,
  children,
  className,
  id,
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        'bg-canvas/40 ring-ink/10 mb-6 min-w-0 rounded-[20px] ring-1 last:mb-0',
        className,
      )}
    >
      {(title || actions) && (
        <header className="border-ink/10 flex flex-wrap items-start justify-between gap-3 border-b px-5 py-4 md:px-7 md:py-5">
          <div className="min-w-0">
            {title && (
              <h2 className="font-display text-lg leading-tight font-semibold tracking-tight">
                {title}
              </h2>
            )}
            {description && (
              <p className="text-ink-soft mt-1 max-w-2xl text-[15px]">{description}</p>
            )}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className="px-5 py-5 md:px-7 md:py-6">
        <div className="max-w-3xl">{children}</div>
      </div>
    </section>
  );
}
