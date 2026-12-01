'use client';

import { ApiError, createHttpClient, errorMessage, fieldErrors } from '@shimanto/sdk';
import type { CheckoutQuote, CheckoutResult, CustomerMe } from '@shimanto/types';
import { Button, Icon, Spot, cn } from '@shimanto/ui';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { type FormEvent, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { analytics } from '@/components/analytics/analytics';
import { PORTAL_URL, PUBLIC_API_URL, PUBLIC_SITE_URL } from '@/lib/public-env';
import { formatPrice } from '@/lib/store';
import { CheckoutSummary } from './checkout-summary';
import { type ManualProofDraft, PaymentOptions, inputClass } from './payment-options';

const api = createHttpClient({ baseUrl: PUBLIC_API_URL });

type Blocked = { kind: 'account-exists' } | { kind: 'owned'; message: string } | null;

function money(amount: number, currency: string) {
  return formatPrice(amount, currency);
}

/**
 * The checkout. On its own page it reads the cart from `?items=`; given `slugs` it checks those out
 * instead, and `embedded` drops the page's own heading and Back link (a landing page shows it in a
 * dialog, so buyers never leave the page they were sold on).
 */
export function Checkout({ slugs, embedded = false }: { slugs?: string[]; embedded?: boolean }) {
  const id = useId();
  const router = useRouter();
  const params = useSearchParams();
  const wanted = slugs?.join(',');
  const items = useMemo(
    () =>
      (wanted ?? params.get('items') ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter((s) => /^[a-z0-9-]{1,120}$/.test(s))
        .slice(0, 10)
        .map((slug) => ({ slug })),
    [params, wanted],
  );
  const cancelled = params.get('cancelled') === '1';

  const [me, setMe] = useState<CustomerMe | null | undefined>(undefined);
  const [quote, setQuote] = useState<CheckoutQuote | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  // Bumped to price the cart again: by the automatic retries, or by "Try again".
  const [quoteAttempt, setQuoteAttempt] = useState(0);
  const autoRetries = useRef(0);
  // False when retrying can't help (the product isn't for sale).
  const [quoteRetryable, setQuoteRetryable] = useState(true);
  const [couponInput, setCouponInput] = useState(params.get('coupon') ?? '');
  const [coupon, setCoupon] = useState(params.get('coupon') ?? '');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [withPassword, setWithPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [website, setWebsite] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [blocked, setBlocked] = useState<Blocked>(null);
  const [chosenOption, setChosenOption] = useState<string | null>(null);
  const [manualProof, setManualProof] = useState<ManualProofDraft>({
    reference: '',
    senderAccount: '',
  });
  // The buyer's choice while it's still offered (a coupon can't change the currency, but be safe),
  // else the store's first way to pay.
  const option =
    quote?.paymentOptions.find((o) => o.id === chosenOption) ?? quote?.paymentOptions[0] ?? null;

  // Signed in? (optional: guests check out with an email)
  useEffect(() => {
    let cancelledReq = false;
    api.get<CustomerMe>('/v1/account/me').then(
      (value) => !cancelledReq && setMe(value),
      () => !cancelledReq && setMe(null),
    );
    return () => {
      cancelledReq = true;
    };
  }, []);

  const checkoutTracked = useRef(false);

  // Price the cart (and coupon) on the server.
  useEffect(() => {
    if (!items.length) return;
    let cancelledReq = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    api.post<CheckoutQuote>('/v1/checkout/quote', { items, couponCode: coupon || undefined }).then(
      (value) => {
        if (cancelledReq) return;
        autoRetries.current = 0;
        setQuote(value);
        setQuoteError(null);
        // begin_checkout once per checkout page (not again when a coupon re-prices it).
        if (!checkoutTracked.current) {
          checkoutTracked.current = true;
          analytics.trackBeginCheckout({
            value: value.total,
            currency: value.currency,
            ...(value.discount ? { discount: value.discount } : {}),
            ...(value.coupon ? { coupon: value.coupon.code } : {}),
            items: value.items.map((i) => ({
              item_id: i.slug,
              item_name: i.name,
              price: i.unitPrice,
              quantity: i.quantity,
              ...(i.discount ? { discount: Math.round(i.discount / i.quantity) } : {}),
            })),
          });
        }
      },
      (e: unknown) => {
        if (cancelledReq) return;
        const unavailable = e instanceof ApiError && e.status === 404;
        // A blip (network, a restarting server): try again quietly before showing an error.
        if (!unavailable && autoRetries.current < 2) {
          autoRetries.current += 1;
          retryTimer = setTimeout(() => setQuoteAttempt((n) => n + 1), 1200 * autoRetries.current);
          return;
        }
        setQuoteRetryable(!unavailable);
        setQuoteError(
          unavailable ? 'This product isn’t available to buy right now.' : errorMessage(e),
        );
      },
    );
    return () => {
      cancelledReq = true;
      clearTimeout(retryTimer);
    };
  }, [items, coupon, quoteAttempt]);

  // Same on server and client (no hydration mismatch): back to this checkout after signing in.
  // Where a cancelled payment comes back to: always the checkout page, with the same cart.
  const returnUrl =
    wanted === undefined
      ? `${PUBLIC_SITE_URL}/checkout?${params.toString()}`
      : `${PUBLIC_SITE_URL}/checkout?items=${encodeURIComponent(wanted)}`;
  const loginHref = `${PORTAL_URL}/login?return=${encodeURIComponent(returnUrl)}${email ? `&email=${encodeURIComponent(email)}` : ''}`;

  const submit = useCallback(
    async (event: FormEvent) => {
      event.preventDefault();
      if (!quote) return;
      setError(null);
      setFields({});
      setBlocked(null);
      if (!me && !/^\S+@\S+\.\S+$/.test(email)) {
        setFields({ email: 'Enter the email for your receipt and account.' });
        return;
      }
      setBusy(true);
      const utm = Object.fromEntries([...params].filter(([k]) => k.startsWith('utm_')));
      try {
        const result = await api.post<CheckoutResult>('/v1/checkout', {
          items,
          couponCode: quote.coupon?.code,
          ...(me
            ? {}
            : {
                email,
                name: name || undefined,
                password: withPassword && password ? password : undefined,
              }),
          locale: 'en',
          utm: Object.keys(utm).length ? utm : undefined,
          attribution: analytics.attributionPayload(),
          ...(quote.paymentRequired && option ? { paymentOption: option.id } : {}),
          ...(quote.paymentRequired && option?.type === 'manual' && manualProof.reference.trim()
            ? {
                manualProof: {
                  reference: manualProof.reference.trim(),
                  senderAccount: manualProof.senderAccount.trim() || undefined,
                },
              }
            : {}),
          website,
        });
        if (result.kind === 'redirect') {
          window.location.assign(result.url);
          return;
        }
        if (result.kind === 'manual') {
          router.push(
            `/checkout/success?order=${result.orderNumber}&manual=1${result.signedIn ? '&account=1' : ''}`,
          );
          return;
        }
        // $0 order: confirmed by the server in this response, so pixels may count it now.
        if (result.purchase) analytics.trackPurchase(result.purchase);
        router.push(
          `/checkout/success?order=${result.orderNumber}&free=1${result.signedIn ? '&account=1' : ''}`,
        );
      } catch (e) {
        const code =
          e instanceof ApiError ? (e.body as { code?: string } | undefined)?.code : undefined;
        if (code === 'ACCOUNT_EXISTS') setBlocked({ kind: 'account-exists' });
        else if (code === 'ALREADY_OWNED') setBlocked({ kind: 'owned', message: errorMessage(e) });
        else {
          const byField = fieldErrors(e);
          setFields(byField);
          setError(
            Object.keys(byField).length ? 'Please check the highlighted fields.' : errorMessage(e),
          );
        }
        setBusy(false);
      }
    },
    [
      quote,
      me,
      email,
      params,
      items,
      name,
      withPassword,
      password,
      website,
      router,
      option,
      manualProof,
    ],
  );

  if (!items.length) {
    return (
      <div className="mx-auto max-w-xl text-center">
        <div className="mx-auto w-48">
          <Spot name="package" />
        </div>
        <h1 className="mt-6 text-4xl font-medium tracking-[-0.04em]">Your cart is empty</h1>
        <p className="text-ink-soft mt-3">Pick something from the store to check out.</p>
        <Button href="/products" className="mt-8">
          Browse the store
        </Button>
      </div>
    );
  }

  const free = quote ? !quote.paymentRequired : false;
  const manual = !free && option?.type === 'manual';
  const paypal = !free && option?.type === 'paypal';
  const cannotPay = Boolean(quote && !free && !option);
  const total = quote ? money(quote.total, quote.currency) : null;

  const label = busy
    ? free
      ? 'Claiming…'
      : manual
        ? 'Placing order…'
        : paypal
          ? 'Opening PayPal…'
          : 'Starting payment…'
    : !quote
      ? quoteError
        ? 'Price unavailable'
        : 'Loading…'
      : free
        ? 'Get it free'
        : manual
          ? 'Place order'
          : paypal
            ? 'Continue to PayPal'
            : `Pay ${total}`;

  const note = free
    ? 'No card needed.'
    : manual
      ? `Nothing is charged here. Pay with ${option?.name}, we confirm it, usually within a day.`
      : paypal
        ? 'You approve the payment on PayPal and come straight back.'
        : 'You pay on Stripe’s secure page. Card details never touch this site.';

  return (
    <div>
      {!embedded && (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => (window.history.length > 1 ? router.back() : router.push('/products'))}
              className="text-ink-soft hover:text-ink inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
            >
              <Icon name="arrowLeft" className="size-4" />
              Back
            </button>
            <h1 className="mt-3 text-[clamp(32px,4.5vw,52px)] leading-[1.02] font-medium tracking-[-0.045em]">
              {free ? 'Claim it in a minute.' : 'Almost yours.'}
            </h1>
          </div>
          <p className="text-ink-soft rounded-pill bg-ink/[0.05] hidden items-center gap-2 px-3.5 py-2 text-sm sm:inline-flex">
            <Icon name="lock" className="text-build size-4" />
            Secure checkout
          </p>
        </div>
      )}

      {cancelled && (
        <p role="status" className="bg-spark/15 mt-6 flex gap-2 rounded-2xl px-4 py-3">
          <Icon name="info" className="mt-0.5 size-4 shrink-0" />
          Payment was cancelled, nothing was charged. You can try again below.
        </p>
      )}

      <div
        className={cn(
          'grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(340px,420px)] lg:gap-12',
          !embedded && 'mt-8 lg:mt-10',
        )}
      >
        <aside className={cn('lg:sticky lg:order-2', embedded ? 'lg:top-0' : 'lg:top-28')}>
          <CheckoutSummary
            quote={quote}
            quoteError={quoteError}
            retryable={quoteRetryable}
            onRetry={() => {
              autoRetries.current = 0;
              setQuoteError(null);
              setQuoteAttempt((n) => n + 1);
            }}
            coupon={coupon}
            couponInput={couponInput}
            onCouponInput={setCouponInput}
            onApplyCoupon={() => setCoupon(couponInput.trim())}
            onRemoveCoupon={() => {
              setCoupon('');
              setCouponInput('');
            }}
            me={me}
          />
        </aside>

        <form onSubmit={submit} className="grid gap-5 lg:order-1" noValidate>
          {/* Honeypot: hidden from people and assistive tech. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>
              Website
              <input
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </label>
          </div>

          <Section
            n={1}
            title="Your details"
            action={
              me === null && (
                <a
                  href={loginHref}
                  className="text-ink-soft hover:text-ink text-sm font-medium underline underline-offset-4"
                >
                  Have an account? Sign in
                </a>
              )
            }
          >
            {me === undefined ? (
              <div
                className="bg-ink/[0.05] h-[60px] animate-pulse rounded-2xl"
                aria-hidden="true"
              />
            ) : me ? (
              <div className="bg-ink/[0.03] ring-ink/10 flex items-center gap-3 rounded-2xl px-4 py-3 ring-1">
                <span className="bg-signal/20 text-signal grid size-10 shrink-0 place-items-center rounded-full font-semibold">
                  {(me.name ?? me.email).slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{me.name ?? me.email}</p>
                  {me.name && <p className="text-ink-soft truncate text-sm">{me.email}</p>}
                </div>
                <span className="rounded-pill bg-build/15 text-build inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold">
                  <Icon name="check" className="size-3" />
                  Signed in
                </span>
              </div>
            ) : (
              <div className="grid gap-4">
                <div>
                  <label htmlFor={`${id}-email`} className="mb-1.5 block text-sm font-medium">
                    Email
                  </label>
                  <div className="relative">
                    <Icon
                      name="mail"
                      className="text-ink-soft pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2"
                    />
                    <input
                      id={`${id}-email`}
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-invalid={Boolean(fields.email)}
                      aria-describedby={`${id}-email-help`}
                      className={cn(inputClass, 'pl-11')}
                    />
                  </div>
                  <p
                    id={`${id}-email-help`}
                    className={cn(
                      'mt-1.5 text-sm',
                      fields.email ? 'font-medium text-[var(--create)]' : 'text-ink-soft',
                    )}
                  >
                    {fields.email ?? 'Your receipt and downloads go here.'}
                  </p>
                </div>
                <div>
                  <label htmlFor={`${id}-name`} className="mb-1.5 block text-sm font-medium">
                    Name <span className="text-ink-soft font-normal">(optional)</span>
                  </label>
                  <input
                    id={`${id}-name`}
                    autoComplete="name"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <label className="flex cursor-pointer items-center justify-between gap-4">
                  <span>
                    <span className="block text-sm font-medium">Create a password now</span>
                    <span className="text-ink-soft block text-sm">
                      Optional. You’re signed in as soon as you order either way.
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    checked={withPassword}
                    onChange={(e) => setWithPassword(e.target.checked)}
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      'relative h-7 w-12 shrink-0 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--signal)]',
                      withPassword ? 'bg-build' : 'bg-ink/15',
                    )}
                  >
                    <span
                      className={cn(
                        'absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform',
                        withPassword && 'translate-x-5',
                      )}
                    />
                  </span>
                </label>
                {withPassword && (
                  <div>
                    <label htmlFor={`${id}-password`} className="mb-1.5 block text-sm font-medium">
                      Password
                    </label>
                    <input
                      id={`${id}-password`}
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      aria-invalid={Boolean(fields.password)}
                      aria-describedby={`${id}-password-help`}
                      className={inputClass}
                    />
                    <p
                      id={`${id}-password-help`}
                      className={cn(
                        'mt-1.5 text-sm',
                        fields.password ? 'font-medium text-[var(--create)]' : 'text-ink-soft',
                      )}
                    >
                      {fields.password ?? 'At least 8 characters.'}
                    </p>
                  </div>
                )}
              </div>
            )}

            {blocked?.kind === 'account-exists' && (
              <div role="alert" className="bg-signal/10 mt-4 rounded-2xl px-4 py-3">
                <p className="font-medium">You already have an account with this email.</p>
                <p className="text-ink-soft mt-1 text-[15px]">
                  <a href={loginHref} className="text-ink font-medium underline underline-offset-4">
                    Sign in
                  </a>{' '}
                  to check out. Forgot your password? You can reset it there.
                </p>
              </div>
            )}
            {blocked?.kind === 'owned' && (
              <div role="alert" className="bg-build/15 mt-4 rounded-2xl px-4 py-3">
                <p className="font-medium">{blocked.message}</p>
                <a
                  href={`${PORTAL_URL}/products`}
                  className="mt-1 inline-block font-medium underline underline-offset-4"
                >
                  Open your products
                </a>
              </div>
            )}
          </Section>

          {quote && !free && (
            <Section n={2} title="Payment">
              <PaymentOptions
                options={quote.paymentOptions}
                selected={option}
                onSelect={setChosenOption}
                total={quote.total}
                currency={quote.currency}
                windowHours={quote.paymentWindowHours}
                proof={manualProof}
                onProof={setManualProof}
              />
            </Section>
          )}

          {error && (
            <p
              role="alert"
              className="flex gap-2 rounded-2xl bg-[var(--create)]/10 px-4 py-3 font-medium text-[var(--create)]"
            >
              <Icon name="alert" className="mt-0.5 size-4 shrink-0" />
              {error}
            </p>
          )}

          {/* On phones the pay button rides along at the bottom of the screen. */}
          <div className="border-ink/10 bg-canvas/85 sticky bottom-0 z-20 -mx-4 border-t px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-xl sm:-mx-0 sm:rounded-3xl sm:border sm:px-4 sm:pb-3 lg:static lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            <div className="flex items-center gap-4">
              {total && (
                <div className="shrink-0 lg:hidden">
                  <p className="text-ink-soft text-xs">Total</p>
                  <p className="text-xl font-semibold tracking-[-0.02em] tabular-nums">
                    {free ? 'Free' : total}
                  </p>
                </div>
              )}
              <Button
                variant="buy"
                type="submit"
                disabled={busy || !quote || me === undefined || cannotPay}
                className="flex-1 justify-center py-3.5 text-lg lg:w-full lg:py-4"
              >
                {label}
              </Button>
            </div>
          </div>

          <div className="grid gap-3">
            <ul className="text-ink-soft flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <li className="inline-flex items-center gap-1.5">
                <Icon name="lock" className="text-build size-4" />
                Secure
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Icon name="bolt" className="text-build size-4" />
                Delivered to your account
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Icon name="chat" className="text-build size-4" />
                Real support
              </li>
            </ul>
            <p className="text-ink-soft text-sm">
              {note} By continuing you agree to the{' '}
              <Link href="/legal/terms" className="underline underline-offset-4">
                terms
              </Link>{' '}
              and{' '}
              <Link href="/legal/refund" className="underline underline-offset-4">
                refund policy
              </Link>
              .
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

/** A numbered step card of the checkout form. */
function Section({
  n,
  title,
  action,
  children,
}: {
  n: number;
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className="bg-ink/[0.02] ring-ink/10 min-w-0 rounded-3xl p-5 ring-1 sm:p-7"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2
          id={id}
          className="flex items-center gap-3 text-lg font-medium tracking-[-0.02em] sm:text-xl"
        >
          <span
            aria-hidden="true"
            className="bg-ink text-canvas grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold tabular-nums"
          >
            {n}
          </span>
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}
