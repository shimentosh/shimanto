'use client';

import type { PaymentOption } from '@shimanto/types';
import { Icon, cn } from '@shimanto/ui';
import { useId } from 'react';
import { formatPrice } from '@/lib/store';

export const inputClass =
  'bg-ink/[0.03] border-ink/12 placeholder:text-ink-soft/60 hover:border-ink/25 w-full rounded-2xl border px-4 py-3.5 text-base outline-none transition-colors focus-visible:border-[var(--signal)] focus-visible:ring-4 focus-visible:ring-[var(--signal)]/15 aria-[invalid=true]:border-[var(--create)] aria-[invalid=true]:ring-4 aria-[invalid=true]:ring-[var(--create)]/15 sm:text-lg';

/** Card / PayPal get a small mark; manual methods show their uploaded logo. */
function OptionMark({ option, className }: { option: PaymentOption; className?: string }) {
  if (option.manual?.logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- store-uploaded logo, any host
      <img
        src={option.manual.logoUrl}
        alt=""
        className={cn('shrink-0 rounded-xl bg-white object-contain p-1', className)}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center rounded-xl text-[11px] font-bold',
        option.type === 'paypal'
          ? 'bg-[#ffc439] text-[#003087]'
          : option.type === 'stripe'
            ? 'bg-[linear-gradient(135deg,#635bff,#a960ee)] text-white'
            : 'bg-ink/[0.08]',
        className,
      )}
    >
      {option.type === 'stripe' ? (
        <Icon name="lock" className="size-[45%]" />
      ) : option.type === 'paypal' ? (
        'PayPal'
      ) : option.manual?.kind === 'BANK_TRANSFER' ? (
        <Icon name="home" className="size-[45%]" />
      ) : (
        option.name.slice(0, 2)
      )}
    </span>
  );
}

/** Ways to pay as tiles; the chosen manual method opens with how to pay. */
export function PaymentOptions({
  options,
  selected,
  onSelect,
  total,
  currency,
  windowHours,
}: {
  options: PaymentOption[];
  selected: PaymentOption | null;
  onSelect: (id: string) => void;
  total: number;
  currency: string;
  windowHours: number;
}) {
  const id = useId();
  if (!options.length) {
    return (
      <p role="alert" className="bg-spark/15 rounded-2xl px-4 py-3">
        Payments aren’t set up yet. Please check back soon.
      </p>
    );
  }
  const cols =
    options.length === 1 ? '' : options.length === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3';
  return (
    <div className="grid gap-4">
      <div
        role="radiogroup"
        aria-label="How do you want to pay?"
        className={cn('grid gap-2.5', cols)}
      >
        {options.map((option) => {
          const checked = selected?.id === option.id;
          return (
            <label
              key={option.id}
              className={cn(
                'relative flex cursor-pointer items-center gap-3 rounded-2xl px-3.5 py-3 ring-1 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--signal)]',
                checked
                  ? 'bg-build/[0.08] ring-build/70 ring-2'
                  : 'ring-ink/12 hover:ring-ink/30 hover:bg-ink/[0.03]',
              )}
            >
              <input
                type="radio"
                name={`${id}-payment`}
                value={option.id}
                checked={checked}
                onChange={() => onSelect(option.id)}
                className="sr-only"
              />
              <OptionMark option={option} className="size-10" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{option.name}</span>
                {options.length === 1 && option.description && (
                  <span className="text-ink-soft block text-sm">{option.description}</span>
                )}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  'grid size-5 shrink-0 place-items-center rounded-full transition',
                  checked ? 'bg-build text-[#0e0f0c]' : 'ring-ink/25 ring-1',
                )}
              >
                {checked && <Icon name="check" className="size-3" />}
              </span>
            </label>
          );
        })}
      </div>
      {options.length > 1 && selected?.description && !selected.manual && (
        <p className="text-ink-soft -mt-1 flex items-center gap-2 text-sm">
          <Icon name="shield" className="size-4 shrink-0" />
          {selected.description}
        </p>
      )}
      {selected?.manual && (
        <div className="bg-ink/[0.03] ring-ink/10 flex gap-3 rounded-2xl px-4 py-3.5 ring-1">
          <OptionMark option={selected} className="size-9" />
          <p className="text-[15px] leading-snug">
            <span className="font-medium">
              Place the order, then send {formatPrice(total, currency)} with {selected.manual.name}.
            </span>{' '}
            <span className="text-ink-soft">
              The next page shows our number and takes your {selected.manual.referenceLabel}. Pay
              within {windowHours} hour{windowHours === 1 ? '' : 's'}.
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
