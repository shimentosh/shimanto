'use client';

import { createHttpClient, errorMessage } from '@shimanto/sdk';
import { Button } from '@shimanto/ui';
import { useState } from 'react';
import { PUBLIC_API_URL } from '@/lib/public-env';

const api = createHttpClient({ baseUrl: PUBLIC_API_URL });

/**
 * The unsubscribe link's page asks for one click rather than acting on load: mail scanners open
 * links on their own, and nobody should be unsubscribed by one.
 */
export function Unsubscribe({ token }: { token: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | { error: string }>('idle');

  if (state === 'done') {
    return (
      <div role="status">
        <p className="text-[20px] leading-tight font-extrabold">You’re unsubscribed.</p>
        <p className="text-ink-soft mt-1 text-[15px] leading-[1.5]">
          No more emails from the skills library. Changed your mind? Enter your email on any skill
          to join again.
        </p>
        <Button href="/skills" variant="secondary" className="mt-4">
          Back to the skills
        </Button>
      </div>
    );
  }

  return (
    <div>
      <p className="text-ink-soft text-[15px] leading-[1.5]">
        You’ll stop getting emails about new skills, and downloads stay locked until you join again.
      </p>
      <Button
        className="mt-4"
        disabled={state === 'sending'}
        onClick={async () => {
          setState('sending');
          try {
            await api.post('/v1/subscribers/unsubscribe', { token });
            setState('done');
          } catch (error) {
            setState({ error: errorMessage(error) });
          }
        }}
      >
        {state === 'sending' ? 'Unsubscribing…' : 'Unsubscribe'}
      </Button>
      {typeof state === 'object' && (
        <p role="alert" className="bg-spark/15 mt-4 rounded-2xl px-4 py-2.5 text-sm font-medium">
          {state.error}
        </p>
      )}
    </div>
  );
}
