'use client';

import type { ApiKey, ApiKeyAccess, CreatedApiKey } from '@shimanto/types';
import {
  ActionButton,
  ConfirmDialog,
  DataTable,
  ErrorState,
  Field,
  FilterChips,
  Icon,
  type IconName,
  Input,
  LoadingState,
  Notice,
  Select,
  StatusBadge,
  type StatusTone,
} from '@shimanto/ui';
import { type FormEvent, type ReactNode, useState } from 'react';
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
  return (
    <div className="grid gap-1.5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-ink text-[15px] font-medium">{label}</p>
        <CopyText text={text} />
      </div>
      <pre className="bg-canvas-2 overflow-x-auto rounded-[12px] p-4 font-mono text-[13px] leading-relaxed whitespace-pre">
        {text}
      </pre>
    </div>
  );
}

function CopyText({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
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
  );
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[32px_1fr] gap-3">
      <span className="bg-ink text-canvas inline-flex size-8 items-center justify-center rounded-full text-sm font-semibold">
        {n}
      </span>
      <div className="min-w-0 pt-1">
        <p className="font-medium">{title}</p>
        <div className="text-ink-soft mt-1 text-[15px]">{children}</div>
      </div>
    </li>
  );
}

const MCP_URL = `${API_URL.replace(/\/+$/, '')}/mcp`;

const ACCESS: Record<ApiKeyAccess, { label: string; hint: string; tone: StatusTone }> = {
  FULL: {
    label: 'Full access',
    hint: 'Everything: products, prices, coupons, orders, refunds. For you and your own assistant.',
    tone: 'success',
  },
  SUPPORT: {
    label: 'Sales & support',
    hint: 'Read the store, send payment links, answer tickets, resend receipts. For bots that talk to customers.',
    tone: 'info',
  },
  READ: {
    label: 'Read only',
    hint: 'Look things up and send payment links. For reports and dashboards.',
    tone: 'neutral',
  },
};
const LEVELS: ApiKeyAccess[] = ['FULL', 'SUPPORT', 'READ'];

/** What a key can do at each level. Mirrors the tool gating in apps/mcp/src/server.ts. */
const CAPABILITIES: Array<{
  icon: IconName;
  title: string;
  detail: string;
  levels: ApiKeyAccess[];
}> = [
  {
    icon: 'chart',
    title: 'Sales reports and the dashboard',
    detail: 'Revenue, best sellers, where buyers came from',
    levels: LEVELS,
  },
  {
    icon: 'search',
    title: 'Look up anything',
    detail: 'Products, orders, customers, tickets, reviews, leads, the audit log',
    levels: LEVELS,
  },
  {
    icon: 'cart',
    title: 'Take payments',
    detail: 'Price a cart and send a checkout link: card, PayPal or bKash',
    levels: LEVELS,
  },
  {
    icon: 'chat',
    title: 'Answer support tickets',
    detail: 'Reply to customers by email, mark tickets solved',
    levels: ['FULL', 'SUPPORT'],
  },
  {
    icon: 'send',
    title: 'Help buyers get their product',
    detail: 'Resend receipts, deliver again, retry a failed delivery, password resets',
    levels: ['FULL', 'SUPPORT'],
  },
  {
    icon: 'users',
    title: 'Follow up leads',
    detail: 'Move leads along and add notes',
    levels: ['FULL', 'SUPPORT'],
  },
  {
    icon: 'eye',
    title: 'Check bKash and bank payments',
    detail: 'The amount, TrxID, sender number and the buyer’s screenshot; reused TrxIDs flagged',
    levels: ['FULL', 'SUPPORT'],
  },
  {
    icon: 'receipt',
    title: 'Confirm payments and deliver',
    detail: 'Approve or reject a bKash or bank payment, one or many at once; confirming delivers',
    levels: ['FULL'],
  },
  {
    icon: 'box',
    title: 'Run the catalogue',
    detail: 'Create and edit products, sales pages, images, files; publish or archive',
    levels: ['FULL'],
  },
  {
    icon: 'tag',
    title: 'Sales, coupons and free links',
    detail: 'Put products on sale, make and pause coupons, give products away',
    levels: ['FULL'],
  },
  {
    icon: 'refund',
    title: 'Orders by hand, refunds and cancels',
    detail:
      'Gifts and outside sales, refunds, cancellations, hand-sent deliveries, revoking access',
    levels: ['FULL'],
  },
  {
    icon: 'heart',
    title: 'Reviews and customers',
    detail: 'Approve, add and edit reviews; disable or re-enable a customer',
    levels: ['FULL'],
  },
];

const NEVER = [
  'Payment, email and storage settings or their keys',
  'Admin users and API keys',
  'Files on the server: uploads only take public links',
];

type Client = 'claude-code' | 'claude' | 'chatgpt' | 'grok' | 'any' | 'local';

const CLIENTS: Array<{ value: Client; label: string }> = [
  { value: 'claude-code', label: 'Claude Code' },
  { value: 'claude', label: 'Claude app' },
  { value: 'chatgpt', label: 'ChatGPT' },
  { value: 'grok', label: 'Grok API' },
  { value: 'any', label: 'Any MCP app' },
  { value: 'local', label: 'Run locally' },
];

function snippet(client: Client, key: string): { label: string; text: string; note: string } {
  const withKey = `${MCP_URL}?key=${key}`;
  switch (client) {
    case 'claude-code':
      return {
        label: 'Terminal',
        text: `claude mcp add --transport http shimanto-store --scope user \\
  ${MCP_URL} \\
  --header "Authorization: Bearer ${key}"`,
        note: 'Run once. Every Claude Code session on this computer can then use the store.',
      };
    case 'claude':
      return {
        label: 'Connector URL',
        text: withKey,
        note: 'Claude on the web, desktop or phone: Settings → Connectors → Add custom connector. Name it “shimanto store” and paste this URL.',
      };
    case 'chatgpt':
      return {
        label: 'MCP server URL',
        text: withKey,
        note: 'ChatGPT: Settings → Apps → Advanced settings → turn on Developer mode, then Create app. Paste this URL and choose “No authentication”: the key is in the link.',
      };
    case 'grok':
      return {
        label: 'xAI Responses API',
        text: `curl https://api.x.ai/v1/responses \\
  -H "Authorization: Bearer $XAI_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "grok-4",
    "input": "Which bKash payments are waiting for me?",
    "tools": [{
      "type": "mcp",
      "server_label": "shimanto-store",
      "server_url": "${withKey}"
    }]
  }'`,
        note: 'Grok connects to the store itself. Swap the model for any current Grok model, and the input for your bot’s message.',
      };
    case 'any':
      return {
        label: 'Cursor, Windsurf, n8n, your own bot',
        text: JSON.stringify(
          {
            mcpServers: {
              'shimanto-store': { url: MCP_URL, headers: { Authorization: `Bearer ${key}` } },
            },
          },
          null,
          2,
        ),
        note: 'Streamable HTTP. Apps that only take a URL can use the link with ?key= instead of the header.',
      };
    case 'local':
      return {
        label: 'claude_desktop_config.json',
        text: JSON.stringify(
          {
            mcpServers: {
              'shimanto-store': {
                command: 'node',
                args: ['/path/to/shimanto/apps/mcp/dist/index.js'],
                env: { SHIMANTO_API_URL: API_URL, SHIMANTO_API_KEY: key },
              },
            },
          },
          null,
          2,
        ),
        note: 'Runs the server on your computer instead, so uploads can use files on your disk. Build it once with pnpm --filter @shimanto/mcp build and use the real path.',
      };
  }
}

const EXAMPLES = [
  'Send rafi@gmail.com a payment link for Content OS',
  'Which bKash payments are waiting for me?',
  'Answer the open support tickets',
  'Put Content OS on 30% off until Friday',
  'How much did we sell this month?',
];

function Check({ on }: { on: boolean }) {
  return on ? (
    <span className="bg-build/25 text-ink inline-flex size-6 items-center justify-center rounded-full">
      <Icon name="check" className="size-3.5" strokeWidth={2.4} />
      <span className="sr-only">Yes</span>
    </span>
  ) : (
    <span className="text-ink-soft/60 inline-flex size-6 items-center justify-center">
      <span aria-hidden>—</span>
      <span className="sr-only">No</span>
    </span>
  );
}

/**
 * Admin → Settings → API & MCP: connect any AI (Claude, ChatGPT, Grok, Cursor, a custom bot) to
 * the store through the hosted MCP server, see what each key level can do, and manage keys. A key
 * acts as you, within its access level, and can never make keys, manage users or change settings.
 * The full key is shown once.
 */
export function ApiKeysSettings() {
  const { data, error, loading, reload } = useApi<ApiKey[]>('/v1/admin/api-keys');
  const [name, setName] = useState('');
  const [expires, setExpires] = useState('');
  const [access, setAccess] = useState<ApiKeyAccess>('FULL');
  const [created, setCreated] = useState<CreatedApiKey | null>(null);
  const [revoking, setRevoking] = useState<ApiKey | null>(null);
  const [client, setClient] = useState<Client>('claude-code');
  const action = useAction();

  const onCreate = async (event: FormEvent) => {
    event.preventDefault();
    const res = await action.run(
      () =>
        api.post<CreatedApiKey>('/v1/admin/api-keys', {
          name,
          access,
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

  const setup = snippet(client, created?.key ?? 'sxk_your_key_here');

  return (
    <div className="grid gap-10">
      <SettingsCard
        title="Connect any AI to your store"
        description="One MCP server for every bot. Claude, ChatGPT, Grok, Cursor or your own bot can sell, take payments, answer support and run the store, with an API key from below."
      >
        <div className="bg-canvas-2 ring-ink/10 flex flex-wrap items-center justify-between gap-3 rounded-[14px] px-4 py-3 ring-1">
          <div className="min-w-0">
            <p className="text-ink-soft text-[13px]">Server URL · Streamable HTTP</p>
            <p className="truncate font-mono text-[15px]">{MCP_URL}</p>
          </div>
          <CopyText text={MCP_URL} />
        </div>
        <p className="text-ink-soft mt-2 text-[13px]">
          Sign each request with <code className="font-mono">Authorization: Bearer sxk_…</code>, or
          add <code className="font-mono">?key=sxk_…</code> to the URL for apps that only take a
          link.
        </p>

        <ol className="mt-7 grid gap-6">
          <Step n={1} title="Create a key below">
            Pick what it may do. A bot that chats with customers should get{' '}
            <span className="text-ink font-medium">Sales &amp; support</span>, never full access.
          </Step>
          <Step n={2} title="Add it to your AI">
            <div className="mt-3">
              <FilterChips
                label="AI app"
                value={client}
                options={CLIENTS}
                onChange={(v) => v && setClient(v)}
              />
            </div>
            <div className="mt-4">
              <CopyBlock label={setup.label} text={setup.text} />
              <p className="text-ink-soft mt-2 text-[13px]">{setup.note}</p>
              {!created && (
                <p className="text-ink-soft mt-1 text-[13px]">
                  Create a key and it’s filled in here for you.
                </p>
              )}
            </div>
          </Step>
          <Step n={3} title="Ask in your own words">
            <ul className="mt-3 flex flex-wrap gap-2">
              {EXAMPLES.map((e) => (
                <li
                  key={e}
                  className="bg-ink/[0.05] text-ink rounded-pill px-3.5 py-1.5 text-[13px]"
                >
                  “{e}”
                </li>
              ))}
            </ul>
          </Step>
        </ol>
      </SettingsCard>

      <SettingsCard
        title="What it can do"
        description="Each key has an access level. The server only offers a bot the tools its key allows, and the API checks every call again."
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-[15px]">
            <thead>
              <tr className="text-ink-soft text-left text-[13px]">
                <th className="pb-3 font-normal">
                  <span className="sr-only">Capability</span>
                </th>
                {LEVELS.map((l) => (
                  <th key={l} className="w-[110px] px-2 pb-3 text-center font-medium">
                    {ACCESS[l].label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CAPABILITIES.map((c) => (
                <tr key={c.title} className="border-ink/10 border-t">
                  <td className="py-3 pr-3">
                    <div className="flex items-start gap-3">
                      <span className="bg-ink/[0.05] mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-[10px]">
                        <Icon name={c.icon} className="size-4" />
                      </span>
                      <div>
                        <p className="font-medium">{c.title}</p>
                        <p className="text-ink-soft text-[13px]">{c.detail}</p>
                      </div>
                    </div>
                  </td>
                  {LEVELS.map((l) => (
                    <td key={l} className="px-2 py-3 text-center">
                      <Check on={c.levels.includes(l)} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-canvas-2 mt-6 rounded-[14px] p-4">
          <p className="flex items-center gap-2 font-medium">
            <Icon name="shield" className="size-4" /> Never, with any key
          </p>
          <ul className="text-ink-soft mt-2 grid gap-1 text-[14px]">
            {NEVER.map((n) => (
              <li key={n}>· {n}</li>
            ))}
          </ul>
          <p className="text-ink-soft mt-3 text-[13px]">
            Refunds, deletes and cancellations always ask you first. Bots that talk to customers are
            told to share only that buyer’s own orders.
          </p>
        </div>
      </SettingsCard>

      <SettingsCard
        title="API keys"
        description="A key acts as you, within its access level. Use one key per app, so you can revoke one without breaking the rest."
      >
        {created && (
          <Notice tone="success" className="mb-6">
            <p className="font-medium">
              “{created.name}” is ready ({ACCESS[created.access].label}). Copy it now: it won’t be
              shown again.
            </p>
            <div className="mt-3">
              <CopyBlock label="Your key" text={created.key} />
            </div>
            <p className="mt-3 text-sm">The setup above now includes this key.</p>
          </Notice>
        )}
        {action.error && (
          <Notice tone="danger" className="mb-6">
            {action.error}
          </Notice>
        )}

        <form onSubmit={onCreate} className="grid gap-4">
          <div className="grid items-end gap-4 sm:grid-cols-[1fr_200px]">
            <Field
              label="Name"
              error={action.fields.name}
              hint="Where it’s used, e.g. Grok sales bot"
            >
              {(p) => (
                <Input
                  {...p}
                  required
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Grok sales bot"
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
          </div>
          <fieldset>
            <legend className="mb-2 text-[15px] font-medium">Access</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {LEVELS.map((l) => (
                <label
                  key={l}
                  className={`cursor-pointer rounded-[14px] p-3.5 ring-1 transition-colors ${
                    access === l ? 'ring-ink bg-ink/[0.04] ring-2' : 'ring-ink/10 hover:ring-ink/30'
                  }`}
                >
                  <input
                    type="radio"
                    name="access"
                    value={l}
                    checked={access === l}
                    onChange={() => setAccess(l)}
                    className="sr-only"
                  />
                  <span className="block font-medium">{ACCESS[l].label}</span>
                  <span className="text-ink-soft mt-1 block text-[13px]">{ACCESS[l].hint}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <ActionButton type="submit" icon="plus" loading={action.isBusy('create')}>
              Create key
            </ActionButton>
          </div>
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
                  key: 'access',
                  header: 'Access',
                  cell: (k) => (
                    <StatusBadge
                      status={k.access}
                      label={ACCESS[k.access].label}
                      tone={ACCESS[k.access].tone}
                    />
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
        description="Anything using this key, like a bot or Claude, stops working right away. This can’t be undone."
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
