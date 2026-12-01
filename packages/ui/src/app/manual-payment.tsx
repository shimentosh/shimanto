'use client';

import { type FormEvent, type ReactNode, useEffect, useState } from 'react';
import { Icon } from '../components/art/icon';
import { cn } from '../lib/cn';
import { FileDrop } from './commerce';
import { ActionButton, Field, Input } from './controls';
import { Notice } from './feedback';
import { formatDateTime, formatMoney } from './format';

/** What a failed submit means: a message for the form, or messages per field. */
export type ManualPaymentError = { message: string | null; fields: Record<string, string> };

type ManualPaymentState = 'AWAITING' | 'SUBMITTED' | 'REJECTED' | 'CONFIRMED' | 'CLOSED';

/**
 * The parts of a customer's order this panel reads: the customer order detail with its manual
 * payment set. Kept here so the UI package doesn't depend on the API types.
 */
export type ManualOrder = {
  number: number;
  total: number;
  currency: string;
  manualPayment: {
    method: {
      kind: string;
      name: string;
      description: string | null;
      logoUrl: string | null;
      qrUrl: string | null;
      fields: Array<{ label: string; value: string }>;
      instructions: string;
      referenceLabel: string;
      senderLabel: string | null;
      proof: 'OFF' | 'OPTIONAL' | 'REQUIRED';
    };
    state: ManualPaymentState;
    dueAt: string | null;
    reference: string | null;
    senderAccount: string | null;
    proof: { filename: string } | null;
    submittedAt: string | null;
    rejectedReason: string | null;
  };
};

const MAX_BYTES = 10 * 1024 * 1024;

const steps = ['Order placed', 'Payment sent', 'Verified'];
const stepIndex: Record<ManualPaymentState, number> = {
  AWAITING: 0,
  REJECTED: 0,
  SUBMITTED: 1,
  CONFIRMED: 2,
  CLOSED: 0,
};

function Stepper({ state }: { state: ManualPaymentState }) {
  const current = stepIndex[state];
  return (
    <ol
      className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm"
      aria-label="Payment progress"
    >
      {steps.map((label, i) => {
        const done = i < current || (state === 'CONFIRMED' && i === current);
        const active = i === current && state !== 'CONFIRMED';
        return (
          <li key={label} className="flex items-center gap-3">
            <span
              className={cn(
                'flex items-center gap-2',
                done || active ? 'text-ink font-medium' : 'text-ink-soft',
              )}
              aria-current={active ? 'step' : undefined}
            >
              <span
                className={cn(
                  'flex size-6 items-center justify-center rounded-full text-xs tabular-nums',
                  done
                    ? 'bg-ink text-canvas'
                    : active
                      ? 'border-ink border-2'
                      : 'border-ink/20 border',
                )}
              >
                {done ? <Icon name="check" className="size-3.5" /> : i + 1}
              </span>
              {label}
            </span>
            {i < steps.length - 1 && <span aria-hidden="true" className="bg-ink/15 h-px w-6" />}
          </li>
        );
      })}
    </ol>
  );
}

/** "Pay by Tue, 28 Oct, 21:00 · 1 day 4 hours left", ticking each minute. */
function Deadline({ dueAt }: { dueAt: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);
  const left = new Date(dueAt).getTime() - now;
  if (left <= 0) {
    return (
      <p className="text-sm font-medium text-[var(--create)]">
        The payment deadline ({formatDateTime(dueAt)}) has passed. Paid already? Send the details
        now; otherwise this order will be cancelled.
      </p>
    );
  }
  const hours = Math.floor(left / 3_600_000);
  const minutes = Math.floor((left % 3_600_000) / 60_000);
  const remaining =
    hours >= 24
      ? `${Math.floor(hours / 24)} day${hours >= 48 ? 's' : ''} ${hours % 24} h left`
      : hours > 0
        ? `${hours} h ${minutes} min left`
        : `${minutes} min left`;
  return (
    <p className={cn('flex items-center gap-2 text-sm', hours < 6 && 'font-medium')}>
      <Icon name="clock" className="size-4" />
      Pay by {formatDateTime(dueAt)} · {remaining}
    </p>
  );
}

/** A value to copy: tap anywhere on the row and it says "Copied". */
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

/** A numbered step heading inside the panel. */
function StepTitle({ n, children, done }: { n: number; children: ReactNode; done?: boolean }) {
  return (
    <h3 className="flex items-center gap-3 text-lg font-medium tracking-tight">
      <span
        className={cn(
          'grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold tabular-nums',
          done ? 'bg-build text-[#0e0f0c]' : 'bg-ink text-canvas',
        )}
      >
        {done ? <Icon name="check" className="size-4" /> : n}
      </span>
      {children}
    </h3>
  );
}

/** Step 1: what to send where, every value one tap to copy; the long steps fold away. */
function HowToPay({ order }: { order: ManualOrder }) {
  const { method } = order.manualPayment;
  const amount = formatMoney(order.total, order.currency);
  const instructions = method.instructions
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const [main, ...rest] = method.fields;
  return (
    <div className="grid gap-4">
      <StepTitle n={1}>
        Send {amount} with {method.name}
      </StepTitle>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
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
          <CopyRow label="Reference" value={`Order #${order.number}`} />
        </div>
        {method.qrUrl && (
          <figure className="justify-self-center">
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
      {instructions.length > 0 && (
        <details className="group ring-ink/10 rounded-2xl ring-1">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
            How to send money with {method.name}
            <Icon
              name="chevronDown"
              className="size-4 transition-transform group-open:rotate-180"
            />
          </summary>
          <ol className="grid gap-2.5 px-4 pb-4">
            {instructions.map((step, i) => (
              <li key={`${i}:${step}`} className="flex gap-3 text-[15px] leading-snug">
                <span className="bg-ink/[0.08] grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold tabular-nums">
                  {i + 1}
                </span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}

/** What the form checks before sending (the shared rules in @shimanto/types). */
export type ManualProofCheck = (input: { reference: string; senderAccount: string }) => {
  reference: string;
  senderAccount: string;
  errors: Record<string, string>;
};

/** Step 2: the transaction id, the number it came from and a screenshot, checked as you go. */
function ProofForm<R>({
  order,
  onChange,
  onCancel,
  upload,
  readError,
  check,
  step,
}: {
  order: ManualOrder;
  onChange: (next: R) => void;
  onCancel?: () => void;
  upload: (form: FormData) => Promise<R>;
  readError: (error: unknown) => ManualPaymentError;
  check?: ManualProofCheck;
  step?: number;
}) {
  const { method } = order.manualPayment;
  const wallet = method.kind === 'MOBILE_WALLET';
  const [reference, setReference] = useState(order.manualPayment.reference ?? '');
  const [sender, setSender] = useState(order.manualPayment.senderAccount ?? '');
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [fileError, setFileError] = useState<string | null>(null);
  const needsFile = method.proof === 'REQUIRED' && !order.manualPayment.proof;

  /** Re-checks one field when the buyer leaves it, and tidies what they typed. */
  const recheck = (field: 'reference' | 'senderAccount') => {
    if (!check) return;
    const value = field === 'reference' ? reference : sender;
    if (!value.trim()) return;
    const result = check({ reference, senderAccount: sender });
    if (field === 'reference') setReference(result.reference);
    else setSender(result.senderAccount);
    setFields((current) => {
      const next = { ...current };
      if (result.errors[field]) next[field] = result.errors[field];
      else delete next[field];
      return next;
    });
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setFileError(null);
    const result = check?.({ reference, senderAccount: sender }) ?? {
      reference: reference.trim(),
      senderAccount: sender.trim(),
      errors: {},
    };
    setReference(result.reference);
    setSender(result.senderAccount);
    setFields(result.errors);
    if (file && file.size > MAX_BYTES) {
      setFileError('Files can be up to 10 MB.');
      return;
    }
    if (needsFile && !file) {
      setFileError('Attach a screenshot or receipt of the payment.');
      return;
    }
    if (Object.keys(result.errors).length) return;
    const form = new FormData();
    form.set('reference', result.reference);
    if (result.senderAccount) form.set('senderAccount', result.senderAccount);
    if (file) form.set('proof', file);
    setBusy(true);
    try {
      onChange(await upload(form));
    } catch (e) {
      const read = readError(e);
      if (read.fields.proof) setFileError(read.fields.proof);
      setFields(read.fields);
      setError(read.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate>
      {step !== undefined && <StepTitle n={step}>Paid? Enter the payment details</StepTitle>}
      {error && <Notice tone="danger">{error}</Notice>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label={method.referenceLabel}
          error={fields.reference}
          hint={wallet ? `In the message ${method.name} sent you, e.g. 9BG4A7XYZ1` : undefined}
        >
          {(f) => (
            <Input
              {...f}
              required
              autoComplete="off"
              autoCapitalize={wallet ? 'characters' : undefined}
              spellCheck={false}
              maxLength={wallet ? 14 : 120}
              placeholder={wallet ? '9BG4A7XYZ1' : undefined}
              className={wallet ? 'font-mono tracking-wider uppercase' : undefined}
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              onBlur={() => recheck('reference')}
            />
          )}
        </Field>
        {method.senderLabel && (
          <Field label={method.senderLabel} error={fields.senderAccount}>
            {(f) => (
              <Input
                {...f}
                required
                autoComplete="off"
                inputMode={wallet ? 'tel' : undefined}
                maxLength={wallet ? 17 : 120}
                placeholder={wallet ? '01XXXXXXXXX' : undefined}
                className={wallet ? 'tabular-nums' : undefined}
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                onBlur={() => recheck('senderAccount')}
              />
            )}
          </Field>
        )}
      </div>
      {method.proof !== 'OFF' && (
        <div>
          <p className="mb-2 font-medium">
            Screenshot of the payment{' '}
            {method.proof === 'OPTIONAL' && (
              <span className="text-ink-soft font-normal">(optional)</span>
            )}
          </p>
          <FileDrop
            file={file}
            onFile={(next) => {
              setFile(next);
              setFileError(null);
            }}
            accept="image/jpeg,image/png,image/webp,application/pdf"
            label="Choose a screenshot or PDF"
            hint={
              order.manualPayment.proof && !file
                ? `Already sent: ${order.manualPayment.proof.filename}. Choose a file to replace it.`
                : 'JPEG, PNG, WebP or PDF, up to 10 MB'
            }
          />
          {fileError && (
            <p role="alert" className="mt-2 text-sm font-medium text-[var(--create)]">
              {fileError}
            </p>
          )}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <ActionButton type="submit" loading={busy} icon="send" className="h-12 px-6 text-base">
          Send payment details
        </ActionButton>
        {onCancel && (
          <ActionButton variant="ghost" onClick={onCancel}>
            Cancel
          </ActionButton>
        )}
      </div>
    </form>
  );
}

/**
 * Manual payment (bKash, bank transfer…) on the order page: how to pay, the deadline, and the
 * form for the transaction details and a screenshot. Shown while the payment is open.
 */
export function ManualPaymentPanel<R>({
  order,
  onChange,
  upload,
  readError,
  check,
  className,
}: {
  order: ManualOrder;
  onChange: (next: R) => void;
  /** Sends the details (multipart: reference, senderAccount, proof) and returns the order. */
  upload: (form: FormData) => Promise<R>;
  readError: (error: unknown) => ManualPaymentError;
  /** Checks and tidies the details before sending; the server runs the same rules. */
  check?: ManualProofCheck;
  className?: string;
}) {
  const payment = order.manualPayment;
  const { method, state } = payment;
  const [editing, setEditing] = useState(false);

  if (state === 'CLOSED') return null;
  if (state === 'CONFIRMED') {
    return (
      <Notice tone="success" className={className} title="Payment confirmed">
        We received your {method.name} payment{payment.reference ? ` (${payment.reference})` : ''}.
        Thank you!
      </Notice>
    );
  }

  return (
    <section
      aria-labelledby="manual-payment-title"
      className={cn('bg-canvas/40 ring-ink/10 rounded-[24px] p-5 ring-1 md:p-7', className)}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          {method.logoUrl ? (
            <img
              src={method.logoUrl}
              alt=""
              className="size-11 rounded-[10px] bg-white object-contain p-1"
            />
          ) : (
            <span className="bg-ink/[0.07] flex size-11 items-center justify-center rounded-[10px]">
              <Icon
                name={method.kind === 'BANK_TRANSFER' ? 'briefcase' : 'send'}
                className="size-5"
              />
            </span>
          )}
          <div>
            <h2 id="manual-payment-title" className="text-xl font-medium tracking-tight">
              {state === 'SUBMITTED' ? 'We’re checking your payment' : `Pay with ${method.name}`}
            </h2>
            {method.description && state !== 'SUBMITTED' && (
              <p className="text-ink-soft text-sm">{method.description}</p>
            )}
          </div>
        </div>
        <Stepper state={state} />
      </div>

      {state === 'REJECTED' && payment.rejectedReason && (
        <Notice tone="danger" className="mt-5" title="We couldn’t confirm your payment">
          {payment.rejectedReason} Please check the details and send them again.
        </Notice>
      )}

      {state === 'SUBMITTED' && !editing ? (
        <div className="mt-5">
          <p className="text-[15px]">
            Thanks! We’ll deliver your order as soon as we confirm the payment, usually within a
            day. You’ll get an email.
          </p>
          <dl className="bg-ink/[0.03] mt-4 grid gap-3 rounded-[14px] px-4 py-3 text-[15px] sm:grid-cols-2">
            <div>
              <dt className="text-ink-soft text-sm">{method.referenceLabel}</dt>
              <dd className="font-medium">{payment.reference}</dd>
            </div>
            {payment.senderAccount && (
              <div>
                <dt className="text-ink-soft text-sm">{method.senderLabel ?? 'Sent from'}</dt>
                <dd className="font-medium">{payment.senderAccount}</dd>
              </div>
            )}
            {payment.proof && (
              <div>
                <dt className="text-ink-soft text-sm">Screenshot</dt>
                <dd className="font-medium">{payment.proof.filename}</dd>
              </div>
            )}
            {payment.submittedAt && (
              <div>
                <dt className="text-ink-soft text-sm">Sent</dt>
                <dd className="font-medium">{formatDateTime(payment.submittedAt)}</dd>
              </div>
            )}
          </dl>
          <ActionButton
            size="sm"
            variant="secondary"
            className="mt-4"
            onClick={() => setEditing(true)}
          >
            Change details
          </ActionButton>
        </div>
      ) : (
        <>
          {state !== 'SUBMITTED' && payment.dueAt && (
            <div className="mt-4">
              <Deadline dueAt={payment.dueAt} />
            </div>
          )}
          {state !== 'SUBMITTED' && (
            <div className="border-ink/10 mt-5 border-t pt-5">
              <HowToPay order={order} />
            </div>
          )}
          <div className="border-ink/10 mt-6 border-t pt-6">
            {state === 'SUBMITTED' && (
              <h3 className="mb-4 text-lg font-medium tracking-tight">Update payment details</h3>
            )}
            <ProofForm
              order={order}
              step={state === 'SUBMITTED' ? undefined : 2}
              check={check}
              onChange={(next) => {
                onChange(next);
                setEditing(false);
              }}
              onCancel={state === 'SUBMITTED' ? () => setEditing(false) : undefined}
              upload={upload}
              readError={readError}
            />
          </div>
        </>
      )}
    </section>
  );
}
