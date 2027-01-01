'use client';

import { createHttpClient, errorMessage, fieldErrors } from '@shimanto/sdk';
import { Icon, cn, useSignedIn } from '@shimanto/ui';
import Link from 'next/link';
import { type FormEvent, useId, useState } from 'react';
import { PUBLIC_API_URL } from '@/lib/public-env';

const api = createHttpClient({ baseUrl: PUBLIC_API_URL });

type State =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'sent'; email: string }
  | { kind: 'error'; message: string };

/**
 * The email box of the skills library. Posts straight from the browser (so the API's rate limit
 * sees each visitor), then asks them to open the email: the link in it confirms the address and
 * unlocks the download. Someone signed in to their account already has it all (one email, one
 * person), so the general boxes tell them that instead of asking again.
 */
export function SubscribeForm({
  skill,
  tool,
  source,
  cta = 'Email me the skill',
  tone = 'light',
  stacked = false,
  className,
}: {
  /** The skill they came for; without one the email links to the whole library. */
  skill?: string;
  /** Or the free tool they came for (a /tools page): the email links to its download. */
  tool?: string;
  /** Where on the site the form sits, e.g. "skills-page". Shows in Admin → Subscribers. */
  source: string;
  cta?: string;
  /** `dark` for the night-coloured band. */
  tone?: 'light' | 'dark';
  /** Fields over the button, for a narrow column. */
  stacked?: boolean;
  className?: string;
}) {
  const id = useId();
  const [state, setState] = useState<State>({ kind: 'idle' });
  const account = useSignedIn(`${PUBLIC_API_URL}/v1/customer/auth/session`);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') ?? '').trim();
    const name = String(form.get('name') ?? '').trim();
    const params = new URLSearchParams(window.location.search);
    const utm = Object.fromEntries([...params].filter(([k]) => k.startsWith('utm_')));
    setState({ kind: 'sending' });
    try {
      await api.post('/v1/subscribers', {
        name,
        email,
        skill,
        tool,
        source,
        locale: 'en',
        utm: Object.keys(utm).length ? utm : undefined,
        website: String(form.get('website') ?? ''),
      });
      setState({ kind: 'sent', email });
    } catch (error) {
      const fields = fieldErrors(error);
      setState({
        kind: 'error',
        message: fields.name
          ? 'Please enter your name.'
          : fields.email
            ? 'That email doesn’t look right.'
            : errorMessage(error),
      });
    }
  }

  const dark = tone === 'dark';
  const field = cn(
    'rounded-pill min-w-0 border px-5 py-3 text-base outline-none',
    dark
      ? 'border-cream/25 bg-cream/10 text-cream placeholder:text-cream/50 focus:border-cream/60'
      : 'border-ink/15 bg-paper text-ink placeholder:text-ink-soft/70 focus:border-ink/40',
  );

  if (account && !skill && !tool && state.kind === 'idle') {
    return (
      <div
        role="status"
        className={cn(
          'rounded-card flex gap-4 border p-5',
          dark ? 'border-cream/20' : 'border-build/50 bg-build/10',
          className,
        )}
      >
        <Icon name="check" className="mt-0.5 size-6" />
        <div>
          <p className="font-medium">
            You’re in{account.name ? `, ${account.name.split(' ')[0]}` : ''}
          </p>
          <p
            className={cn('mt-1 text-sm leading-relaxed', dark ? 'text-cream/75' : 'text-ink-soft')}
          >
            You’re signed in{account.email ? ` as ${account.email}` : ''}, so every free skill and
            tool here downloads with one click. No second sign-up needed.
          </p>
          <Link
            href="/skills"
            className="mt-2 inline-block text-sm font-medium underline underline-offset-4"
          >
            Browse the skills
          </Link>
        </div>
      </div>
    );
  }

  if (state.kind === 'sent') {
    return (
      <div
        role="status"
        className={cn(
          'rounded-card flex gap-4 border p-5',
          dark ? 'border-cream/20' : 'border-build/50 bg-build/10',
          className,
        )}
      >
        <Icon name="mail" className="mt-0.5 size-6" />
        <div>
          <p className="font-medium">Check your inbox</p>
          <p
            className={cn('mt-1 text-sm leading-relaxed', dark ? 'text-cream/75' : 'text-ink-soft')}
          >
            The link is on its way to <strong className="font-medium">{state.email}</strong>. Open
            it to {skill || tool ? 'get your download' : 'unlock the library'}. Not there in a
            minute? Look in Promotions or Spam.
          </p>
          <button
            type="button"
            onClick={() => setState({ kind: 'idle' })}
            className="mt-2 text-sm font-medium underline underline-offset-4"
          >
            Use another email
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className={cn('relative', className)}>
      <div className={cn('grid gap-2', !stacked && 'sm:grid-cols-2')}>
        <label htmlFor={`${id}-name`} className="sr-only">
          Your name
        </label>
        <input
          id={`${id}-name`}
          name="name"
          type="text"
          required
          maxLength={100}
          autoComplete="name"
          placeholder="Your name"
          aria-invalid={state.kind === 'error' || undefined}
          className={field}
        />
        <label htmlFor={`${id}-email`} className="sr-only">
          Your email
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          aria-describedby={`${id}-note`}
          aria-invalid={state.kind === 'error' || undefined}
          className={field}
        />
        {/* Left empty by people; bots fill it in. */}
        <input
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute -left-[9999px] h-px w-px opacity-0"
        />
        <button
          type="submit"
          disabled={state.kind === 'sending'}
          className={cn(
            'group press-buy rounded-pill inline-flex items-center justify-center gap-2 px-6 py-3 font-semibold whitespace-nowrap disabled:opacity-60',
            !stacked && 'sm:col-span-2 sm:justify-self-start',
          )}
        >
          {state.kind === 'sending' ? 'Sending…' : cta}
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
            →
          </span>
        </button>
      </div>
      {state.kind === 'error' && (
        <p role="alert" className="bg-spark/15 mt-3 rounded-2xl px-4 py-2.5 text-sm font-medium">
          {state.message}
        </p>
      )}
      <p
        id={`${id}-note`}
        className={cn('mt-3 text-sm leading-relaxed', dark ? 'text-cream/65' : 'text-ink-soft')}
      >
        Free. You’ll also get new tools and skills by email now and then. Unsubscribe any time.
      </p>
    </form>
  );
}
