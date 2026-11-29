import { type Accent, Chip, cn } from '@shimanto/ui';

/**
 * A price with its discount: the real price, the compare-at price struck through, and "20% off".
 * Sizes are relative, so it fits a big hero price and a small buy bar alike.
 */
export function PriceTag({
  label,
  wasLabel,
  saving,
  tone = 'build',
  compact = false,
  className,
}: {
  label: string;
  wasLabel?: string;
  saving?: number;
  tone?: Accent;
  /** Leaves out the "% off" chip where there's no room, e.g. the mobile buy bar. */
  compact?: boolean;
  className?: string;
}) {
  if (!wasLabel) return <span className={className}>{label}</span>;
  return (
    <span className={cn('inline-flex flex-wrap items-center gap-x-[0.4em] gap-y-1', className)}>
      <span>{label}</span>
      <s className="text-ink-soft text-[0.62em] font-normal tracking-normal">
        <span className="sr-only">was </span>
        {wasLabel}
      </s>
      {!compact && saving ? (
        <Chip tone={tone} className="tracking-normal">
          {saving}% off
        </Chip>
      ) : null}
    </span>
  );
}
