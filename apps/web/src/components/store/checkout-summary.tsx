'use client';

import type { CheckoutQuote, CustomerMe } from '@shimanto/types';
import { Button, Icon, cn } from '@shimanto/ui';
import { useId, useState } from 'react';
import { formatPrice } from '@/lib/store';

type Line = CheckoutQuote['items'][number];

function Thumb({ line, className }: { line: Line; className?: string }) {
  return (
    <span
      className={cn(
        'bg-canvas-2 ring-ink/10 relative block shrink-0 overflow-hidden rounded-xl ring-1',
        className,
      )}
    >
      {line.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- product cover from R2
        <img src={line.imageUrl} alt="" className="size-full object-cover" />
      ) : (
        <span className="text-ink-soft grid size-full place-items-center bg-gradient-to-br from-white/[0.08] to-transparent text-lg font-medium">
          {line.name.slice(0, 1)}
        </span>
      )}
    </span>
  );
}

function Delivery({ line }: { line: Line }) {
  return (
    <span className="text-ink-soft mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[13px]">
      {line.deliveryMethods.includes('R2') && (
        <span className="inline-flex items-center gap-1">
          <Icon name="download" className="size-3.5" /> Download
        </span>
      )}
      {line.deliveryMethods.includes('GITHUB') && (
        <span className="inline-flex items-center gap-1">
          <Icon name="github" className="size-3.5" /> GitHub repo
        </span>
      )}
      {line.deliveryMethods.includes('MANUAL') && (
        <span className="inline-flex items-center gap-1">
          <Icon name="send" className="size-3.5" /> Sent by hand
        </span>
      )}
      {line.deliveryMethods.includes('LICENSE') && (
        <span className="inline-flex items-center gap-1">
          <Icon name="key" className="size-3.5" /> License key
        </span>
      )}
    </span>
  );
}

/**
 * The order: what's in it, coupon and total. On phones it folds into one line above the form
 * (tap to open); from `lg` it sits open beside the form.
 */
export function CheckoutSummary({
  quote,
  quoteError,
  retryable,
  onRetry,
  coupon,
  couponInput,
  onCouponInput,
  onApplyCoupon,
  onRemoveCoupon,
  me,
}: {
  quote: CheckoutQuote | null;
  quoteError: string | null;
  retryable: boolean;
  onRetry: () => void;
  coupon: string;
  couponInput: string;
  onCouponInput: (value: string) => void;
  onApplyCoupon: () => void;
  onRemoveCoupon: () => void;
  me: CustomerMe | null | undefined;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [couponOpen, setCouponOpen] = useState(Boolean(coupon));
  const money = (amount: number) => (quote ? formatPrice(amount, quote.currency) : '');
  const first = quote?.items[0];

  return (
    <div className="bg-paper ring-ink/10 overflow-hidden rounded-3xl ring-1">
      {/* Phones: one tappable line. */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-body`}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 p-4 text-left lg:hidden"
      >
        {first ? (
          <Thumb line={first} className="size-12" />
        ) : (
          <span className="bg-ink/[0.06] size-12 shrink-0 animate-pulse rounded-xl" />
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">
            {first ? first.name : 'Your order'}
            {quote && quote.items.length > 1 && (
              <span className="text-ink-soft font-normal"> +{quote.items.length - 1}</span>
            )}
          </span>
          <span className="text-ink-soft inline-flex items-center gap-1 text-sm">
            {open ? 'Hide details' : 'Show details'}
            <Icon
              name="chevronDown"
              className={cn('size-3.5 transition-transform', open && 'rotate-180')}
            />
          </span>
        </span>
        {quote && (
          <span className="text-right">
            {quote.discount > 0 && (
              <span className="text-ink-soft block text-xs tabular-nums line-through">
                {money(quote.subtotal)}
              </span>
            )}
            <span className="block text-lg font-semibold tabular-nums">
              {quote.paymentRequired ? money(quote.total) : 'Free'}
            </span>
          </span>
        )}
      </button>

      <div
        id={`${id}-body`}
        className={cn(
          'border-ink/10 border-t p-5 sm:p-7 lg:block lg:border-t-0',
          !open && !quoteError && 'hidden',
        )}
      >
        <h2 className="hidden text-lg font-medium tracking-[-0.02em] lg:block">Order summary</h2>

        {quoteError ? (
          <div className="lg:mt-5">
            <p role="alert" className="font-medium">
              {quoteError}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {retryable && <Button onClick={onRetry}>Try again</Button>}
              <Button href="/products" variant="secondary">
                Back to the store
              </Button>
            </div>
          </div>
        ) : !quote ? (
          <div className="space-y-3 lg:mt-5" aria-hidden="true">
            <div className="flex gap-3">
              <div className="bg-ink/[0.06] size-16 animate-pulse rounded-xl" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="bg-ink/[0.06] h-4 animate-pulse rounded" />
                <div className="bg-ink/[0.06] h-4 w-2/3 animate-pulse rounded" />
              </div>
            </div>
          </div>
        ) : (
          <>
            <ul className="grid gap-4 lg:mt-5">
              {quote.items.map((line) => (
                <li key={line.productId} className="flex items-start gap-3.5">
                  <span className="relative">
                    <Thumb line={line} className="size-16" />
                    {line.quantity > 1 && (
                      <span className="bg-ink text-canvas absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full text-[11px] font-semibold">
                        {line.quantity}
                      </span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block leading-snug font-medium">{line.name}</span>
                    <Delivery line={line} />
                  </span>
                  <span className="text-right tabular-nums">
                    {line.discount > 0 && (
                      <span className="text-ink-soft block text-sm line-through">
                        {money(line.unitPrice * line.quantity)}
                      </span>
                    )}
                    <span className="block font-medium">{money(line.total)}</span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="border-ink/10 mt-5 border-t pt-4">
              {quote.coupon ? (
                <div className="bg-build/10 flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-sm">
                  <span className="text-build inline-flex items-center gap-2 font-medium">
                    <Icon name="tag" className="size-4" />
                    {quote.coupon.code}
                  </span>
                  <button
                    type="button"
                    onClick={onRemoveCoupon}
                    className="text-ink-soft hover:text-ink underline underline-offset-4"
                  >
                    Remove
                  </button>
                </div>
              ) : couponOpen ? (
                <form
                  className="flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    onApplyCoupon();
                  }}
                >
                  <label htmlFor={`${id}-coupon`} className="sr-only">
                    Coupon code
                  </label>
                  <input
                    id={`${id}-coupon`}
                    placeholder="Coupon code"
                    autoCapitalize="characters"
                    value={couponInput}
                    onChange={(e) => onCouponInput(e.target.value)}
                    className="bg-ink/[0.03] border-ink/12 placeholder:text-ink-soft/60 min-w-0 flex-1 rounded-xl border px-3.5 py-2.5 uppercase outline-none focus-visible:border-[var(--signal)] focus-visible:ring-4 focus-visible:ring-[var(--signal)]/15"
                  />
                  <button
                    type="submit"
                    disabled={!couponInput.trim()}
                    className="bg-ink text-canvas rounded-xl px-4 font-medium transition-opacity disabled:opacity-40"
                  >
                    Apply
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setCouponOpen(true)}
                  className="text-ink-soft hover:text-ink inline-flex items-center gap-2 text-sm font-medium"
                >
                  <Icon name="tag" className="size-4" />
                  Have a coupon code?
                </button>
              )}
              {quote.couponError && coupon && (
                <p role="alert" className="mt-2 text-sm font-medium text-[var(--create)]">
                  {quote.couponError}
                </p>
              )}
            </div>

            <dl className="border-ink/10 mt-4 grid gap-1.5 border-t pt-4 tabular-nums">
              {quote.discount > 0 && (
                <>
                  <div className="text-ink-soft flex justify-between">
                    <dt>Subtotal</dt>
                    <dd>{money(quote.subtotal)}</dd>
                  </div>
                  <div className="text-build flex justify-between">
                    <dt>You save</dt>
                    <dd>−{money(quote.discount)}</dd>
                  </div>
                </>
              )}
              <div className="mt-1 flex items-baseline justify-between">
                <dt className="text-lg font-medium">Total</dt>
                <dd className="text-[28px] font-semibold tracking-[-0.03em]">
                  {quote.paymentRequired ? money(quote.total) : 'Free'}
                </dd>
              </div>
            </dl>

            {quote.requiresGithub && (
              <div className="bg-ink/[0.04] mt-5 flex gap-3 rounded-2xl p-4 text-sm">
                <Icon name="github" className="mt-0.5 size-5 shrink-0" />
                <p>
                  <span className="font-medium">Private GitHub repository access.</span>{' '}
                  <span className="text-ink-soft">
                    {me?.github.connected
                      ? `We’ll invite @${me.github.login} right after checkout.`
                      : 'Connect GitHub on your account page after checkout and the invite is sent automatically.'}
                  </span>
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
