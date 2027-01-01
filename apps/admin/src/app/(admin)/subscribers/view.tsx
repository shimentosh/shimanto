'use client';

import type { AdminSubscriber, SubscriberStats, SubscriberStatus } from '@shimanto/types';
import {
  ActionButton,
  ConfirmDialog,
  DataTable,
  EmptyState,
  ErrorState,
  FilterChips,
  LoadMore,
  LoadingState,
  Notice,
  PageHeader,
  SearchInput,
  StatRow,
  StatusBadge,
  type StatusTone,
  formatDate,
} from '@shimanto/ui';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { api } from '@/lib/api';
import { useAction } from '@/lib/use-action';
import { useApi } from '@/lib/use-api';
import { useDebounced, usePaged } from '@/lib/use-paged';

const STATUSES: Array<{ value: SubscriberStatus; label: string; tone: StatusTone }> = [
  { value: 'CONFIRMED', label: 'Confirmed', tone: 'success' },
  { value: 'PENDING', label: 'Not confirmed yet', tone: 'warning' },
  { value: 'UNSUBSCRIBED', label: 'Unsubscribed', tone: 'neutral' },
];
const statusOf = (s: SubscriberStatus) => STATUSES.find((x) => x.value === s)!;
const count = (n: number) => n.toLocaleString('en-US');

/** What they came for: a skill's slug, or `tool:slug` for a free tool. */
const wantLabel = (item: string | null) =>
  !item ? 'The library' : item.startsWith('tool:') ? `Tool: ${item.slice(5)}` : `Skill: ${item}`;

/** Where a subscriber came from, in words: the skill page, the library band, or a raw source. */
function sourceLabel(source: string | null) {
  if (!source) return 'Unknown';
  if (source.startsWith('skill:')) return `Skill page: ${source.slice(6)}`;
  if (source.startsWith('tool:')) return `Tool page: ${source.slice(5)}`;
  if (source === 'home') return 'Home page';
  if (source === 'skills-library') return 'Skills library (bottom form)';
  if (source === 'skills-soon') return 'Skills library (opening soon)';
  return source;
}

export function SubscribersView() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const status = (params.get('status') ?? '') as SubscriberStatus | '';
  const [q, setQ] = useState(params.get('q') ?? '');
  const query = useDebounced(q);

  const filter = useMemo(() => ({ status, q: query }), [status, query]);
  const list = usePaged<AdminSubscriber>('/v1/admin/subscribers', filter);
  const stats = useApi<SubscriberStats>('/v1/admin/subscribers/stats');
  const action = useAction();
  const [removing, setRemoving] = useState<AdminSubscriber | null>(null);

  const setParam = (name: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    router.replace(`${pathname}?${next}`);
  };

  const [exporting, setExporting] = useState(false);
  /** Fetched through the API client (so an expired session refreshes), then saved as a file. */
  const exportCsv = async () => {
    setExporting(true);
    try {
      const csv = await api.get<string>('/v1/admin/subscribers/export.csv', filter);
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      const a = Object.assign(document.createElement('a'), {
        href: url,
        download: `subscribers-${new Date().toISOString().slice(0, 10)}.csv`,
      });
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  const s = stats.data;

  return (
    <>
      <PageHeader
        title="Subscribers"
        description="Everyone who gave their email for a free skill or tool. They confirm by opening the link in the email."
        actions={
          <ActionButton
            variant="secondary"
            icon="download"
            loading={exporting}
            onClick={() => void exportCsv()}
          >
            Export CSV
          </ActionButton>
        }
      />

      {s && (
        <>
          <StatRow
            className="mb-6"
            stats={[
              {
                label: 'On the list',
                value: count(s.confirmed),
                hint: 'Confirmed, can be emailed',
                href: '/subscribers?status=CONFIRMED',
              },
              {
                label: 'Not confirmed yet',
                value: count(s.pending),
                hint: 'Haven’t opened the email',
                href: '/subscribers?status=PENDING',
              },
              {
                label: 'New this week',
                value: count(s.last7Days),
                hint: `${count(s.last30Days)} in 30 days`,
              },
              {
                label: 'All signups',
                value: count(s.total),
                hint: `${count(s.unsubscribed)} unsubscribed`,
              },
            ]}
          />
          {(s.topSkills.length > 0 || s.topSources.length > 0) && (
            <div className="mb-8 grid gap-4 md:grid-cols-2">
              <TopList
                title="What brings signups"
                rows={s.topSkills.map((t) => [wantLabel(t.skill), t.count])}
              />
              <TopList
                title="Where they signed up"
                rows={s.topSources.map((t) => [sourceLabel(t.source), t.count])}
              />
            </div>
          )}
        </>
      )}

      <div className="mb-6 grid gap-4">
        <SearchInput
          className="w-full sm:w-80"
          placeholder="Search name, email, skill or source"
          aria-label="Search subscribers"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <FilterChips
          label="Subscriber status"
          value={status}
          onChange={(v) => setParam('status', v)}
          options={[
            { value: '', label: 'All' },
            ...STATUSES.map(({ value, label }) => ({ value, label })),
          ]}
        />
      </div>

      {action.error && (
        <Notice tone="danger" className="mb-4">
          {action.error}
        </Notice>
      )}
      {action.success && (
        <Notice tone="success" className="mb-4">
          {action.success}
        </Notice>
      )}

      {list.error ? (
        <ErrorState message={list.error} onRetry={list.reload} />
      ) : list.loading ? (
        <LoadingState rows={8} />
      ) : (
        <>
          <DataTable
            caption="Subscribers"
            rows={list.items}
            rowKey={(r) => r.id}
            empty={
              <EmptyState
                spot="magnifier"
                title={status || query ? 'No subscribers found' : 'No subscribers yet'}
                description={
                  status || query
                    ? 'Try a different filter or search.'
                    : 'People who enter their email for a free skill or tool show up here.'
                }
              />
            }
            columns={[
              {
                key: 'email',
                header: 'Subscriber',
                cell: (r) => (
                  <div className="min-w-0">
                    <p className="truncate">
                      {r.name ?? <span className="text-ink-soft">No name</span>}
                    </p>
                    <p className="text-ink-soft truncate text-sm">
                      {r.email}
                      {r.customer ? ' · customer' : r.account ? ' · has an account' : ''}
                    </p>
                  </div>
                ),
              },
              {
                key: 'status',
                header: 'Status',
                cell: (r) => (
                  <StatusBadge
                    status={r.status}
                    label={statusOf(r.status).label}
                    tone={statusOf(r.status).tone}
                  />
                ),
              },
              {
                key: 'came',
                header: 'Came for',
                hideOnMobile: true,
                cell: (r) => (
                  <div className="max-w-[18rem] min-w-0">
                    <p className="truncate">{wantLabel(r.firstSkill)}</p>
                    <p className="text-ink-soft truncate text-sm">
                      {r.utm?.utm_source
                        ? `${r.utm.utm_source}${r.utm.utm_campaign ? ` · ${r.utm.utm_campaign}` : ''}`
                        : sourceLabel(r.source)}
                    </p>
                  </div>
                ),
              },
              {
                key: 'downloads',
                header: 'Downloads',
                hideOnMobile: true,
                cell: (r) => <span className="tabular-nums">{r.downloads}</span>,
              },
              {
                key: 'date',
                header: 'Joined',
                hideOnMobile: true,
                cell: (r) => formatDate(r.createdAt),
              },
              {
                key: 'actions',
                header: <span className="sr-only">Actions</span>,
                cell: (r) => (
                  <ActionButton
                    size="sm"
                    variant="ghost"
                    icon="trash"
                    aria-label={`Delete ${r.email}`}
                    onClick={() => setRemoving(r)}
                  />
                ),
              },
            ]}
          />
          <LoadMore
            hasMore={list.hasMore}
            loading={list.loadingMore}
            onClick={() => void list.loadMore()}
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(removing)}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={`Delete ${removing?.name ?? removing?.email ?? 'this subscriber'}?`}
        description="Removes them and their download history for good. To stop emailing someone but keep the record, they can unsubscribe from any email instead."
        confirmLabel="Delete subscriber"
        tone="danger"
        onConfirm={async () => {
          if (!removing) return;
          const ok = await action.run(
            () => api.delete(`/v1/admin/subscribers/${removing.id}`).then(() => true),
            { key: 'delete', success: 'Subscriber deleted.' },
          );
          if (ok) {
            list.reload();
            stats.reload();
          }
        }}
      />
    </>
  );
}

function TopList({ title, rows }: { title: string; rows: Array<[string, number]> }) {
  if (rows.length === 0) return null;
  const max = Math.max(...rows.map(([, n]) => n));
  return (
    <div className="ring-ink/10 rounded-2xl p-4 ring-1">
      <p className="text-sm font-medium">{title}</p>
      <ul className="mt-3 grid gap-2">
        {rows.map(([label, n]) => (
          <li key={label} className="grid gap-1">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="truncate">{label}</span>
              <span className="text-ink-soft tabular-nums">{count(n)}</span>
            </div>
            <div className="bg-ink/5 h-1.5 overflow-hidden rounded-full">
              <div
                className="bg-build h-full rounded-full"
                style={{ width: `${(n / max) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
