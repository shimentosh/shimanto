'use client';

import { type Accent, Button, Chip, accentBg, cn } from '@shimanto/ui';
import Link from 'next/link';
import { useId, useState } from 'react';
import { analytics } from '@/components/analytics/analytics';
import { PriceTag } from './price-tag';

export interface OrderOption {
  slug: string;
  name: string;
  blurb?: string;
  features: string[];
  priceLabel?: string;
  /** Struck-through compare-at price and percent off, when the product is discounted. */
  wasLabel?: string;
  saving?: number;
  /** A running offer's line, e.g. "Early-bird · 37 of 100 left". */
  note?: string;
  /** Minor units, for analytics (add_to_cart). */
  amount?: number;
  currency?: string;
  purchasable: boolean;
  highlight?: boolean;
}

function Check({ tone }: { tone: Accent }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'text-on-world mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[11px]',
        accentBg[tone],
      )}
    >
      ✓
    </span>
  );
}

/**
 * Pricing: pick an option (tiers render as a pricing table), then continue to checkout. Samples
 * and unreleased products show why they can't be bought.
 */
export function OrderPanel({
  productName,
  options,
  tone,
  status,
}: {
  productName: string;
  options: OrderOption[];
  tone: Accent;
  status: 'available' | 'coming-soon' | 'sample';
}) {
  const id = useId();
  const initial =
    options.find((o) => o.highlight && o.purchasable) ??
    options.find((o) => o.purchasable) ??
    options.find((o) => o.highlight) ??
    options[0];
  const [selected, setSelected] = useState(initial?.slug);
  const option = options.find((o) => o.slug === selected);
  const tiered = options.length > 1;
  const free = option?.priceLabel === 'Free';

  return (
    <div className="grid gap-3">
      <fieldset className={cn('grid gap-3', options.length === 2 && 'sm:grid-cols-2')}>
        <legend className="sr-only">Choose an option</legend>
        {options.map((o) => {
          const active = o.slug === selected;
          return (
            <label
              key={o.slug}
              className={cn(
                'border-ink/15 relative flex cursor-pointer flex-col rounded-2xl border p-4 transition-colors',
                tiered && active && 'border-ink ring-ink ring-1',
                tiered && 'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--signal)]',
                !tiered && 'cursor-default',
              )}
            >
              {tiered && (
                <input
                  type="radio"
                  name={`${id}-option`}
                  value={o.slug}
                  checked={active}
                  onChange={() => setSelected(o.slug)}
                  className="sr-only"
                />
              )}
              <div className="flex items-start justify-between gap-3">
                <span className="text-ink-soft text-[13px] font-semibold">{o.name}</span>
                {o.highlight && (
                  <Chip variant="status" tone={tone}>
                    Most popular
                  </Chip>
                )}
              </div>
              <p className="mt-2 text-[26px] leading-tight font-extrabold tracking-[-0.02em]">
                <PriceTag
                  label={o.priceLabel ?? '—'}
                  wasLabel={o.wasLabel}
                  saving={o.saving}
                  tone={tone}
                />
              </p>
              <p className="text-ink-soft text-[13px]">
                {o.priceLabel === 'Free'
                  ? 'No card needed'
                  : o.priceLabel
                    ? 'One-time payment'
                    : 'Pricing announced at launch'}
              </p>
              {o.note && <p className="mt-1 text-[13px] font-medium">{o.note}</p>}
              {o.blurb && <p className="mt-3 text-[15px] leading-[1.5]">{o.blurb}</p>}
              {o.features.length > 0 && (
                <ul className="mt-3 space-y-2">
                  {o.features.map((f) => (
                    <li key={f} className="flex gap-2.5 text-[15px] leading-snug">
                      <Check tone={tone} />
                      {f}
                    </li>
                  ))}
                </ul>
              )}
            </label>
          );
        })}
      </fieldset>

      <div className="border-ink/15 rounded-2xl border p-4">
        {status === 'available' && option ? (
          <div>
            <p className="text-ink-soft text-[13px] font-semibold">Checkout</p>
            <p className="mt-1 text-[17px] leading-snug font-bold">
              {productName}
              {tiered && <span className="text-ink-soft"> · {option.name}</span>}
            </p>
            <p className="mt-1 text-[22px] leading-tight font-extrabold tracking-[-0.02em]">
              <PriceTag
                label={option.priceLabel ?? '—'}
                wasLabel={option.wasLabel}
                saving={option.saving}
                tone={tone}
              />
            </p>
            {option.note && <p className="mt-1 text-[13px] font-medium">{option.note}</p>}
            <Button
              variant="buy"
              href={`/checkout?items=${encodeURIComponent(option.slug)}`}
              className={cn(
                'mt-4 w-full justify-center py-2.5 text-[15px] font-bold',
                !option.purchasable && 'pointer-events-none opacity-50',
              )}
              aria-disabled={!option.purchasable || undefined}
              onClick={() =>
                analytics.trackAddToCart(
                  {
                    item_id: option.slug,
                    item_name: `${productName}${tiered ? ` · ${option.name}` : ''}`,
                    price: option.amount ?? 0,
                    quantity: 1,
                  },
                  option.currency ?? 'USD',
                )
              }
            >
              {free ? 'Get it free' : 'Continue to checkout'}
            </Button>
            <ul className="text-ink-soft mt-4 space-y-1 text-[13px]">
              <li>
                🔒{' '}
                {free
                  ? 'No card needed.'
                  : 'Secure payment by Stripe. Card details never touch this site.'}
              </li>
              <li>
                ⚡ Everything lands in your account right after {free ? 'you claim it' : 'payment'}.
              </li>
              <li>
                Digital product, final sale.{' '}
                <Link href="/legal/refund" className="text-ink underline underline-offset-4">
                  Refund policy
                </Link>
              </li>
            </ul>
          </div>
        ) : status === 'sample' ? (
          <div>
            <Chip variant="status" tone="idea">
              Sample · preview only
            </Chip>
            <p className="mt-3 text-[17px] leading-snug font-bold">This product is an example.</p>
            <p className="text-ink-soft mt-1 text-[15px] leading-[1.5]">
              It shows how this kind of product looks in the store and only appears in development.
              Create a product with the same slug in the admin to start selling it for real.
            </p>
          </div>
        ) : (
          <div>
            <Chip variant="status" tone="spark">
              Coming soon
            </Chip>
            <p className="mt-3 text-[17px] leading-snug font-bold">Not on sale yet.</p>
            <p className="text-ink-soft mt-1 text-[15px] leading-[1.5]">
              Ask for early access and you&apos;ll hear first, before the public launch.
            </p>
            <Button href={`/collaborate?intent=PRODUCT_COLLABORATION`} className="mt-4">
              Get early access
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
