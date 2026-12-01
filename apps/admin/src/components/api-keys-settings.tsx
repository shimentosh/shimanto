'use client';

import type { ApiKey, CreatedApiKey } from '@shimanto/types';
import {
  ActionButton,
  ConfirmDialog,
  DataTable,
  ErrorState,
  Field,
  Input,
  LoadingState,
  Notice,
  Select,
  StatusBadge,
} from '@shimanto/ui';
import { type FormEvent, useState } from 'react';
import { api } from '@/lib/api';
import { API_URL } from '@/lib/config';
import { useAction } from '@/lib/use-action';
import { useApi } from '@/lib/use-api';
import { SettingsCard } from '@/components/settings-card';

const when = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '—';

function keyState(k: ApiKey): { status: string; label: string } {
  if (k.revokedAt) return { status: 'CANCELLED', label: 'Revoked' };
  if (k.expiresAt && new Date(k.expiresAt) <= new Date())
    return { status: 'FAILED', label: 'Expired' };
  return { status: 'ACTIVE', label: 'Active' };
}

function CopyBlock({ label, text }: { label: string; text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="grid gap-1.5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[15px] font-medium">{label}</p>
        <ActionButton
          variant="ghost"
          size="sm"
          icon={copied ? 'check' : 'copy'}
          onClick={async () => {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? 'Copied' : 'Copy'}
        </ActionButton>
      </div>
      <pre className="bg-canvas-2 overflow-x-auto rounded-[12px] p-4 font-mono text-[13px] leading-relaxed whitespace-pre">
        {text}
      </pre>
    </div>
  );
}

function setupSnippets(key: string) {
  const path = '/path/to/shimanto/apps/mcp/dist/index.js';
  const desktop = JSON.stringify(
    {
      mcpServers: {
        'shimanto-store': {
          command: 'node',
          args: [path],
          env: { SHIMANTO_API_URL: API_URL, SHIMANTO_API_KEY: key },
        },
      },
    },
    null,
    2,
  );
  const code = `claude mcp add shimanto-store --scope user \\
  --env SHIMANTO_API_URL=${API_URL} \\
  --env SHIMANTO_API_KEY=${key} \\
  -- node ${path}`;
  return { desktop, code };
}

/**
 * Admin → Settings → API & MCP: personal API keys for the MCP server (Claude manages the store)
 * and scripts. A key acts as you, with your role, but can't make keys, manage users or change
 * settings. The full key is shown once.
 */
export function ApiKeysSettings() {
  const { data, error, loading, reload } = useApi<ApiKey[]>('/v1/admin/api-keys');
  const [name, setName] = useState('');
  const [expires, setExpires] = useState('');
  const [created, setCreated] = useState<CreatedApiKey | null>(null);
  const [revoking, setRevoking] = useState<ApiKey | null>(null);
  const action = useAction();

  const onCreate = async (event: FormEvent) => {
    event.preventDefault();
    const res = await action.run(
      () =>
        api.post<CreatedApiKey>('/v1/admin/api-keys', {
          name,
          expiresInDays: expires ? Number(expires) : null,
        }),
      { key: 'create' },
    );
    if (res) {
      setCreated(res);
      setName('');
      reload();
    }
  };

  const snippets = setupSnippets(created?.key ?? 'sxk_your_key_here');

  return (
    <div className="grid gap-10">
      <SettingsCard
        title="Manage the store from Claude"
        description="The shimanto MCP server lets Claude list products, run sales, make coupons and free links, handle orders, reply to tickets and approve reviews, using an API key from below."
      >
        <ol className="text-ink-soft grid list-decimal gap-2 pl-5 text-[15px]">
          <li>
            Build it once in the repo:{' '}
            <code className="font-mono">pnpm --filter @shimanto/mcp build</code>
          </li>
          <li>Create a key below. It’s shown once, so set it up right away.</li>
          <li>
            Paste one of these, with the real path to{' '}
            <code className="font-mono">apps/mcp/dist/index.js</code>. Then ask Claude things like
            “put Content OS on 30% off until Friday”.
          </li>
        </ol>
        <div className="mt-6 grid gap-5">
          <CopyBlock label="Claude Code (terminal)" text={snippets.code} />
          <CopyBlock label="Claude Desktop (claude_desktop_config.json)" text={snippets.desktop} />
        </div>
      </SettingsCard>

      <SettingsCard
        title="API keys"
        description="A key acts as you, with your role. It can’t create keys, manage admins or change settings. Revoke a key the moment you stop using it."
      >
        {created && (
          <Notice tone="success" className="mb-6">
            <p className="font-medium">
              “{created.name}” is ready. Copy it now: it won’t be shown again.
            </p>
            <div className="mt-3">
              <CopyBlock label="Your key" text={created.key} />
            </div>
            <p className="mt-3 text-sm">The setup snippets above now include this key.</p>
          </Notice>
        )}
        {action.error && (
          <Notice tone="danger" className="mb-6">
            {action.error}
          </Notice>
        )}

        <form onSubmit={onCreate} className="grid items-end gap-4 sm:grid-cols-[1fr_200px_auto]">
          <Field
            label="Name"
            error={action.fields.name}
            hint="Where it’s used, e.g. Claude on my Mac"
          >
            {(p) => (
              <Input
                {...p}
                required
                maxLength={60}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Claude on my Mac"
              />
            )}
          </Field>
          <Field label="Expires">
            {(p) => (
              <Select {...p} value={expires} onChange={(e) => setExpires(e.target.value)}>
                <option value="">Never</option>
                <option value="30">In 30 days</option>
                <option value="90">In 90 days</option>
                <option value="365">In a year</option>
              </Select>
            )}
          </Field>
          <ActionButton type="submit" icon="plus" loading={action.isBusy('create')}>
            Create key
          </ActionButton>
        </form>

        <div className="mt-8">
          {loading && !data ? (
            <LoadingState rows={2} />
          ) : error || !data ? (
            <ErrorState message={error ?? undefined} onRetry={reload} />
          ) : (
            <DataTable
              rows={data}
              rowKey={(k) => k.id}
              empty="No keys yet."
              columns={[
                {
                  key: 'name',
                  header: 'Name',
                  cell: (k) => (
                    <div>
                      <p className="font-medium">{k.name}</p>
                      <p className="text-ink-soft font-mono text-[13px]">{k.prefix}…</p>
                    </div>
                  ),
                },
                {
                  key: 'status',
                  header: 'Status',
                  cell: (k) => <StatusBadge {...keyState(k)} />,
                },
                {
                  key: 'used',
                  header: 'Last used',
                  cell: (k) => when(k.lastUsedAt),
                  hideOnMobile: true,
                },
                {
                  key: 'expires',
                  header: 'Expires',
                  cell: (k) => when(k.expiresAt),
                  hideOnMobile: true,
                },
                {
                  key: 'created',
                  header: 'Created',
                  cell: (k) => when(k.createdAt),
                  hideOnMobile: true,
                },
                {
                  key: 'actions',
                  header: <span className="sr-only">Actions</span>,
                  align: 'right',
                  cell: (k) =>
                    k.revokedAt ? null : (
                      <ActionButton variant="ghost" size="sm" onClick={() => setRevoking(k)}>
                        Revoke
                      </ActionButton>
                    ),
                },
              ]}
            />
          )}
        </div>
      </SettingsCard>

      <ConfirmDialog
        open={Boolean(revoking)}
        onOpenChange={(open) => !open && setRevoking(null)}
        title={`Revoke “${revoking?.name ?? ''}”?`}
        description="Anything using this key, like Claude, stops working right away. This can’t be undone."
        confirmLabel="Revoke key"
        tone="danger"
        onConfirm={async () => {
          if (!revoking) return;
          await api.delete(`/v1/admin/api-keys/${revoking.id}`);
          if (created?.id === revoking.id) setCreated(null);
          setRevoking(null);
          reload();
        }}
      />
    </div>
  );
}
