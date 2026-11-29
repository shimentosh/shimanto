'use client';

import { errorMessage, fieldErrors } from '@shimanto/sdk';
import { ActionButton, Icon, type IconName, Notice, cn } from '@shimanto/ui';
import { type ComponentPropsWithoutRef, type FormEvent, type ReactNode, useState } from 'react';

export function AuthHeading({ title, description }: { title: string; description?: ReactNode }) {
  return (
    <div className="mb-8">
      <h1 className="font-display text-[34px] leading-[1.05] font-semibold tracking-[-0.025em]">
        {title}
      </h1>
      {description && <p className="text-ink-soft mt-2 text-[15px]">{description}</p>}
    </div>
  );
}

/**
 * Form wrapper for the auth pages: submit state, a top-level error and per-field errors from
 * the API's validation response.
 */
export function useFormSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  const submit = (action: () => Promise<void>) => async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setFields({});
    try {
      await action();
    } catch (e) {
      const byField = fieldErrors(e);
      setFields(byField);
      setError(Object.keys(byField).length ? null : errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return { busy, error, fields, setError, submit };
}

export function FormError({ error }: { error: string | null }) {
  if (!error) return null;
  return <Notice tone="danger">{error}</Notice>;
}

export function SubmitButton({ busy, children }: { busy: boolean; children: ReactNode }) {
  return (
    <ActionButton type="submit" loading={busy} className="mt-1 h-12 w-full text-base">
      {children}
    </ActionButton>
  );
}

type AuthInputProps = ComponentPropsWithoutRef<'input'> & {
  /** From `Field`: wires the label, hint and error. */
  describedBy?: string;
  invalid?: boolean;
  icon: IconName;
};

/**
 * A roomy input for the sign-in pages: an icon on the left, and for passwords a button to show
 * what was typed.
 */
export function AuthInput({
  icon,
  describedBy,
  invalid,
  type,
  className,
  ...props
}: AuthInputProps) {
  const [shown, setShown] = useState(false);
  const password = type === 'password';
  return (
    <div className="group relative">
      <Icon
        name={icon}
        className={cn(
          'pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 transition-colors',
          invalid ? 'text-create' : 'text-ink-soft/70 group-focus-within:text-ink',
        )}
      />
      <input
        type={password && shown ? 'text' : type}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        className={cn(
          'bg-ink/[0.04] border-ink/12 text-ink placeholder:text-ink-soft/50 hover:border-ink/25 h-13 w-full rounded-2xl border pr-4 pl-12 text-base transition outline-none',
          'focus-visible:bg-ink/[0.02] focus-visible:border-[var(--signal)] focus-visible:ring-4 focus-visible:ring-[var(--signal)]/15',
          'aria-[invalid=true]:border-create aria-[invalid=true]:ring-create/15 aria-[invalid=true]:ring-4',
          password && 'pr-12',
          className,
        )}
        {...props}
      />
      {password && (
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-label={shown ? 'Hide password' : 'Show password'}
          aria-pressed={shown}
          className="text-ink-soft hover:text-ink hover:bg-ink/[0.06] absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-xl transition-colors"
        >
          <Icon name={shown ? 'eyeOff' : 'eye'} className="size-[18px]" />
        </button>
      )}
    </div>
  );
}
