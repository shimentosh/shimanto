'use client';

import type { ManualMethodView, PaymentOption } from '@shimanto/types';
import { Icon, cn } from '@shimanto/ui';
import { useId, useState } from 'react';
import { formatPrice } from '@/lib/store';

export const inputClass =
  'bg-ink/[0.03] border-ink/12 placeholder:text-ink-soft/60 hover:border-ink/25 w-full rounded-2xl border px-4 py-3.5 text-base outline-none transition-colors focus-visible:border-[var(--signal)] focus-visible:ring-4 focus-visible:ring-[var(--signal)]/15 aria-[invalid=true]:border-[var(--create)] aria-[invalid=true]:ring-4 aria-[invalid=true]:ring-[var(--create)]/15 sm:text-lg';

export interface ManualProofDraft {
  reference: string;
  senderAccount: string;
}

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

/** A value to copy: tap anywhere on the row, and it says "Copied". */
function CopyRow({ label, value, big }: { label: string; value: string; big?: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          // Clipboard blocked: the value is on screen to copy by hand.
        }
      }}
      className="group bg-canvas/60 ring-ink/10 hover:ring-ink/25 flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left ring-1 transition"
    >
      <span className="min-w-0">
        <span className="text-ink-soft block text-xs font-medium tracking-wide uppercase">
          {label}
        </span>
        <span
          className={cn(
            'block truncate font-medium tabular-nums',
            big ? 'text-2xl tracking-[-0.02em] sm:text-[28px]' : 'text-lg',
          )}
        >
          {value}
        </span>
      </span>
      <span
        aria-live="polite"
        className={cn(
          'rounded-pill inline-flex shrink-0 items-center gap-1.5 px-3 py-1.5 text-sm font-medium transition-colors',
          copied ? 'bg-build/20 text-build' : 'bg-ink/[0.07] group-hover:bg-ink/[0.12]',
        )}
      >
        <Icon name={copied ? 'check' : 'copy'} className="size-3.5" />
        {copied ? 'Copied' : 'Copy'}
      </span>
    </button>
  );
}

/** How to pay a manual method: amount and account to copy, QR, and short steps. */
function ManualPaymentDetails({
  method,
  logo,
  total,
  currency,
  windowHours,
}: {
  method: ManualMethodView;
  logo: React.ReactNode;
  total: number;
  currency: string;
  windowHours: number;
}) {
  const steps = method.instructions
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const amount = formatPrice(total, currency);
  const [main, ...rest] = method.fields;
  return (
    <div className="bg-ink/[0.03] ring-ink/10 overflow-hidden rounded-3xl ring-1">
      <div className="flex items-center gap-3 px-5 pt-5">
        {logo}
        <p className="text-[15px] leading-snug">
          <span className="text-ink-soft">Send</span>{' '}
          <span className="font-semibold tabular-nums">{amount}</span>{' '}
          <span className="text-ink-soft">with {method.name}</span>
        </p>
      </div>

      <div className="grid gap-2.5 p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
        <div className="grid gap-2.5">
          {main && <CopyRow label={main.label} value={main.value} big />}
          <CopyRow label="Amount" value={amount.replace(/[^\d.,]/g, '')} />
          {rest.map((field) => (
            <CopyRow
              key={`${field.label}:${field.value}`}
              label={field.label}
              value={field.value}
            />
          ))}
        </div>
        {method.qrUrl && (
          <figure className="justify-self-center">
            {/* eslint-disable-next-line @next/next/no-img-element -- store-uploaded QR code */}
            <img
              src={method.qrUrl}
              alt={`${method.name} QR code`}
              className="size-40 rounded-2xl bg-white object-contain p-2"
            />
            <figcaption className="text-ink-soft mt-1.5 text-center text-xs">
              Scan to pay
            </figcaption>
          </figure>
        )}
      </div>

      {steps.length > 0 && (
        <ol className="border-ink/10 grid gap-2.5 border-t px-5 py-5">
          {steps.map((step, i) => (
            <li key={`${i}:${step}`} className="flex gap-3 text-[15px] leading-snug">
              <span className="bg-ink/[0.08] grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold tabular-nums">
                {i + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
      )}

      <p className="bg-spark/10 text-ink-soft flex gap-2 px-5 py-3 text-sm">
        <Icon name="clock" className="mt-0.5 size-4 shrink-0" />
        <span>
          Pay within {windowHours} hour{windowHours === 1 ? '' : 's'}. We deliver as soon as the
          payment is confirmed.
        </span>
      </p>
    </div>
  );
}

/** Optional: the buyer already paid, so the transaction details can come with the order. */
function ProofNow({
  method,
  proof,
  onProof,
}: {
  method: ManualMethodView;
  proof: ManualProofDraft;
  onProof: (proof: ManualProofDraft) => void;
}) {
  const id = useId();
  const [open, setOpen] = useState(Boolean(proof.reference));
  return (
    <div className="ring-ink/10 rounded-3xl ring-1">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-proof`}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
      >
        <span className="flex items-center gap-3">
          <span className="bg-build/15 text-build grid size-8 shrink-0 place-items-center rounded-full">
            <Icon name="receipt" className="size-4" />
          </span>
          <span>
            <span className="block font-medium">Already paid?</span>
            <span className="text-ink-soft block text-sm">
              Add the {method.referenceLabel} now (optional)
            </span>
          </span>
        </span>
        <Icon
          name="chevronDown"
          className={cn('size-4 shrink-0 transition-transform', open && 'rotate-180')}
        />
      </button>
      {open && (
        <div id={`${id}-proof`} className="grid gap-4 px-5 pb-5">
          <div>
            <label htmlFor={`${id}-reference`} className="mb-1.5 block text-sm font-medium">
              {method.referenceLabel}
            </label>
            <input
              id={`${id}-reference`}
              autoComplete="off"
              value={proof.reference}
              onChange={(e) => onProof({ ...proof, reference: e.target.value })}
              className={inputClass}
            />
          </div>
          {method.senderLabel && (
            <div>
              <label htmlFor={`${id}-sender`} className="mb-1.5 block text-sm font-medium">
                {method.senderLabel}
              </label>
              <input
                id={`${id}-sender`}
                inputMode="tel"
                autoComplete="off"
                value={proof.senderAccount}
                onChange={(e) => onProof({ ...proof, senderAccount: e.target.value })}
                className={inputClass}
              />
            </div>
          )}
          <p className="text-ink-soft text-sm">
            You can also add them later on your order page
            {method.proof !== 'OFF' ? ', with a screenshot of the payment' : ''}.
          </p>
        </div>
      )}
    </div>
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
  proof,
  onProof,
}: {
  options: PaymentOption[];
  selected: PaymentOption | null;
  onSelect: (id: string) => void;
  total: number;
  currency: string;
  windowHours: number;
  proof: ManualProofDraft;
  onProof: (proof: ManualProofDraft) => void;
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
        <>
          <ManualPaymentDetails
            method={selected.manual}
            logo={<OptionMark option={selected} className="size-9" />}
            total={total}
            currency={currency}
            windowHours={windowHours}
          />
          <ProofNow method={selected.manual} proof={proof} onProof={onProof} />
        </>
      )}
    </div>
  );
}
