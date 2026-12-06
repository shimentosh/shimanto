'use client';

import { errorMessage } from '@shimanto/sdk';
import { ActionButton, Notice, PageHeader } from '@shimanto/ui';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api';
import { useSession } from '@/lib/session';
import { Panel } from '@/components/panel';

const APPS: Record<string, string> = { 'content-os': 'Content OS' };

/**
 * Only an app on this computer may receive the key: http on 127.0.0.1 or localhost, under its
 * /studio/ pages. Anything else is refused, so a link elsewhere can't collect a buyer's key.
 */
function localReturn(value: string | null): URL | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    const local = url.hostname === '127.0.0.1' || url.hostname === 'localhost';
    return url.protocol === 'http:' && local && url.pathname.startsWith('/studio/') ? url : null;
  } catch {
    return null;
  }
}

/**
 * Connects an app the buyer runs on their computer (Content OS Studio) to their account, so it
 * can update itself in one click. The key goes back in the URL fragment, which never reaches a
 * server log; the state the app sent must come back unchanged.
 */
export function ConnectView() {
  const params = useSearchParams();
  const { me } = useSession();
  const app = APPS[params.get('app') ?? ''] ?? 'your app';
  const target = localReturn(params.get('return'));
  const state = params.get('state') ?? '';
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [key, setKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function connect() {
    setBusy(true);
    setError(null);
    try {
      const { key } = await api.post<{ key: string }>('/v1/account/update-key');
      setKey(key);
      if (target) {
        const back = new URL(target);
        back.hash = new URLSearchParams({ key, state }).toString();
        window.location.assign(back.toString());
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        title={`Connect ${app}`}
        description="One click, once per computer. After that, updates install from the Update button."
      />
      <div className="grid max-w-2xl gap-6">
        {error && <Notice tone="danger">{error}</Notice>}
        <Panel
          icon="download"
          title={`Let ${app} on this computer update itself`}
          description={`${app} gets a private update key for ${me?.email ?? 'your account'}. It can only download products you bought, and stops working if a purchase is refunded.`}
        >
          {key && !target ? (
            <div className="grid gap-3">
              <p className="text-ink-soft text-sm">
                Copy this key and paste it where {app} asks for it:
              </p>
              <code className="bg-canvas rounded-lg px-3 py-2 text-sm break-all">{key}</code>
              <div>
                <ActionButton
                  variant="secondary"
                  icon={copied ? 'check' : 'copy'}
                  onClick={() => {
                    void navigator.clipboard.writeText(key).then(() => setCopied(true));
                  }}
                >
                  {copied ? 'Copied' : 'Copy key'}
                </ActionButton>
              </div>
            </div>
          ) : (
            <div className="grid gap-3">
              <div>
                <ActionButton icon="key" loading={busy} onClick={() => void connect()}>
                  {`Connect ${app}`}
                </ActionButton>
              </div>
              {!target && (
                <p className="text-ink-soft text-sm">
                  Opened this page yourself? Connecting shows a key to paste into {app}.
                </p>
              )}
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}
