'use client';

import type { LeadIntent, LeadStatus } from '@shimanto/types';
import {
  ActionButton,
  DataTable,
  EmptyState,
  ErrorState,
  FilterChips,
  LoadMore,
  LoadingState,
  PageHeader,
  SearchInput,
  Select,
  StatusBadge,
  formatDate,
  humanize,
} from '@shimanto/ui';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { api } from '@/lib/api';
import {
  type AdminLead,
  LEAD_INTENTS,
  LEAD_STATUSES,
  intentLabel,
  leadTone,
  sourceLabel,
} from '@/lib/leads';
import { useDebounced, usePaged } from '@/lib/use-paged';

export function LeadsView() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const status = (params.get('status') ?? '') as LeadStatus | '';
  const intent = (params.get('intent') ?? '') as LeadIntent | '';
  const [q, setQ] = useState(params.get('q') ?? '');
  const query = useDebounced(q);

  const filter = useMemo(() => ({ status, intent, q: query }), [status, intent, query]);
  const list = usePaged<AdminLead>('/v1/admin/leads', filter);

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
      const csv = await api.get<string>('/v1/admin/leads/export.csv', filter);
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      const a = Object.assign(document.createElement('a'), {
        href: url,
        download: `leads-${new Date().toISOString().slice(0, 10)}.csv`,
      });
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Leads"
        description="People to follow up: unpaid orders and messages from the collaborate form."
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

      <div className="mb-6 grid gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <SearchInput
            className="w-full sm:w-80"
            placeholder="Search name, email or company"
            aria-label="Search leads"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <Select
            aria-label="What they want"
            value={intent}
            onChange={(e) => setParam('intent', e.target.value)}
            className="h-10 py-0"
          >
            <option value="">Any reason</option>
            {LEAD_INTENTS.map((i) => (
              <option key={i} value={i}>
                {i === 'UNPAID_ORDER' ? 'Unpaid orders' : intentLabel(i)}
              </option>
            ))}
          </Select>
        </div>
        <FilterChips
          label="Lead status"
          value={status}
          onChange={(v) => setParam('status', v)}
          options={[
            { value: '', label: 'All' },
            ...LEAD_STATUSES.map((s) => ({ value: s, label: humanize(s) })),
          ]}
        />
      </div>

      {list.error ? (
        <ErrorState message={list.error} onRetry={list.reload} />
      ) : list.loading ? (
        <LoadingState rows={8} />
      ) : (
        <>
          <DataTable
            caption="Leads"
            rows={list.items}
            rowKey={(l) => l.id}
            rowHref={(l) => `/leads/${l.id}`}
            empty={
              <EmptyState
                spot="magnifier"
                title={status || intent || query ? 'No leads found' : 'No leads yet'}
                description={
                  status || intent || query
                    ? 'Try a different filter or search.'
                    : 'Unpaid orders and collaborate form messages show up here.'
                }
              />
            }
            columns={[
              {
                key: 'lead',
                header: 'Lead',
                cell: (l) => (
                  <div className="min-w-0">
                    <p className="truncate">{l.name}</p>
                    <p className="text-ink-soft truncate text-sm">{l.email}</p>
                  </div>
                ),
              },
              {
                key: 'want',
                header: 'What they want',
                cell: (l) => (
                  <div className="max-w-[26rem] min-w-0">
                    <p className="truncate">{intentLabel(l.intent)}</p>
                    <p className="text-ink-soft truncate text-sm">{l.message.split('\n')[0]}</p>
                  </div>
                ),
              },
              {
                key: 'source',
                header: 'Source',
                hideOnMobile: true,
                cell: (l) => (
                  <span className="text-ink-soft block max-w-[14rem] truncate text-sm">
                    {sourceLabel(l)}
                  </span>
                ),
              },
              {
                key: 'status',
                header: 'Status',
                cell: (l) => <StatusBadge status={l.status} tone={leadTone(l.status)} />,
              },
              {
                key: 'date',
                header: 'Date',
                hideOnMobile: true,
                cell: (l) => formatDate(l.createdAt),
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
    </>
  );
}
