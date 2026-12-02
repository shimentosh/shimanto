'use client';

import type {
  AdminOrderBulkAction,
  AdminOrderBulkResult,
  AdminOrderSummary,
} from '@shimanto/types';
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
  Select,
  StatusBadge,
  formatDate,
  formatMoney,
  humanize,
} from '@shimanto/ui';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { api } from '@/lib/api';
import { deliveryStatusOf } from '@/lib/delivery';
import { useDebounced, usePaged } from '@/lib/use-paged';

const STATUSES = ['PENDING', 'PROCESSING', 'COMPLETED', 'CANCELLED', 'REFUNDED'] as const;
/** Not an order status: manual payments with proof sent, waiting for the team. */
const TO_VERIFY = 'TO_VERIFY';
/** Every paid order (paid, being delivered or completed): what the list opens on. */
const PAID = 'PAID';
const ALL = 'ALL';
type Chip = (typeof STATUSES)[number] | typeof TO_VERIFY | typeof PAID | typeof ALL;

const PROVIDERS: Record<AdminOrderSummary['provider'], string> = {
  FREE: 'Free',
  STRIPE: 'Card',
  PAYPAL: 'PayPal',
  MANUAL: 'Manual',
};
const FULFILLMENT = [
  'PENDING',
  'PROCESSING',
  'PARTIALLY_DELIVERED',
  'DELIVERED',
  'FAILED',
  'COMPLETED',
] as const;

/** Which selected orders each bulk action applies to (the API checks again, order by order). */
const BULK: Array<{
  action: AdminOrderBulkAction;
  label: string;
  done: string;
  fits: (o: AdminOrderSummary) => boolean;
}> = [
  {
    action: 'confirm-payment',
    label: 'Confirm payment',
    done: 'Payment confirmed',
    fits: (o) => o.provider === 'MANUAL' && o.status === 'PENDING' && o.paymentStatus === 'PENDING',
  },
  {
    action: 'fulfill',
    label: 'Re-run delivery',
    done: 'Delivery re-run',
    fits: (o) => ['PAID', 'PROCESSING', 'COMPLETED'].includes(o.status),
  },
  {
    action: 'resend-confirmation',
    label: 'Resend email',
    done: 'Email sent',
    fits: () => true,
  },
  {
    action: 'cancel',
    label: 'Cancel',
    done: 'Cancelled',
    fits: (o) => o.status !== 'CANCELLED' && o.status !== 'REFUNDED',
  },
];

/** "Cancelled #6, #7. Skipped #4: This order is already cancelled." */
function bulkSummary(done: string, result: AdminOrderBulkResult) {
  const nums = (list: Array<{ number: number | null }>) =>
    list.map((o) => (o.number === null ? '?' : `#${o.number}`)).join(', ');
  const parts = [];
  if (result.done.length) parts.push(`${done}: ${nums(result.done)}.`);
  for (const f of result.failed) {
    parts.push(`Skipped ${f.number === null ? 'an order' : `#${f.number}`}: ${f.reason}`);
  }
  return parts.join(' ');
}

export function OrdersView() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const statusParam = params.get('status') ?? '';
  const fulfillmentStatus = params.get('fulfillmentStatus') ?? '';
  const source = params.get('source') ?? '';
  const customerId = params.get('customerId') ?? '';
  const toVerify = params.get('toVerify') === 'true';
  const [q, setQ] = useState(params.get('q') ?? '');
  const query = useDebounced(q);
  // Opens on paid orders. A search or a customer's orders look through everything instead,
  // so a cancelled order is still found by its number.
  const chip: Chip = toVerify
    ? TO_VERIFY
    : ((statusParam || (query || customerId ? ALL : PAID)) as Chip);
  const status = chip === PAID || chip === ALL || chip === TO_VERIFY ? '' : chip;

  const filter = useMemo(
    () => ({
      status,
      fulfillmentStatus,
      source,
      customerId,
      q: query,
      toVerify: toVerify ? 'true' : '',
      paid: chip === PAID ? 'true' : '',
    }),
    [status, fulfillmentStatus, source, customerId, query, toVerify, chip],
  );
  const list = usePaged<AdminOrderSummary>('/v1/admin/orders', filter);

  // Bulk actions: pick rows, then act on the ones each action fits.
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [running, setRunning] = useState<AdminOrderBulkAction | null>(null);
  const [outcome, setOutcome] = useState<{ ok: boolean; text: string } | null>(null);
  // Only rows on screen count, so a filter change never acts on orders you can't see.
  const picked = list.items.filter((o) => selected.has(o.id));
  const runBulk = async (action: AdminOrderBulkAction) => {
    const bulk = BULK.find((b) => b.action === action)!;
    const ids = picked.filter(bulk.fits).map((o) => o.id);
    if (!ids.length) return;
    setRunning(action);
    setOutcome(null);
    try {
      const result = await api.post<AdminOrderBulkResult>('/v1/admin/orders/bulk', {
        action,
        ids,
      });
      setOutcome({ ok: result.failed.length === 0, text: bulkSummary(bulk.done, result) });
      setSelected(new Set());
      list.reload();
    } catch (e) {
      setOutcome({ ok: false, text: e instanceof Error ? e.message : 'Something went wrong.' });
    } finally {
      setRunning(null);
    }
  };

  const setParams = (values: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [name, value] of Object.entries(values)) {
      if (value) next.set(name, value);
      else next.delete(name);
    }
    router.replace(`${pathname}?${next}`);
  };
  const setParam = (name: string, value: string) => setParams({ [name]: value });

  const [exporting, setExporting] = useState(false);
  /** Fetched through the API client (so an expired session refreshes), then saved as a file. */
  const exportCsv = async () => {
    setExporting(true);
    try {
      const csv = await api.get<string>('/v1/admin/orders/export.csv', filter);
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      const a = Object.assign(document.createElement('a'), {
        href: url,
        download: `orders-${new Date().toISOString().slice(0, 10)}.csv`,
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
        title="Orders"
        description="Each order is the single record of what a customer bought, paid and received."
        actions={
          <>
            <ActionButton
              variant="secondary"
              icon="download"
              loading={exporting}
              onClick={() => void exportCsv()}
            >
              Export CSV
            </ActionButton>
            <ActionButton icon="plus" href="/orders/new">
              New order
            </ActionButton>
          </>
        }
      />

      <div className="mb-6 grid gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <SearchInput
            className="w-full sm:w-80"
            placeholder="Search email, name or #number"
            aria-label="Search orders"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            <Select
              aria-label="Delivery status"
              value={fulfillmentStatus}
              onChange={(e) => setParam('fulfillmentStatus', e.target.value)}
              className="h-10 py-0"
            >
              <option value="">Any delivery</option>
              {FULFILLMENT.map((s) => (
                <option key={s} value={s}>
                  {humanize(s)}
                </option>
              ))}
            </Select>
            <Select
              aria-label="Source"
              value={source}
              onChange={(e) => setParam('source', e.target.value)}
              className="h-10 py-0"
            >
              <option value="">Any source</option>
              <option value="CHECKOUT">Checkout</option>
              <option value="ADMIN">Created by admin</option>
            </Select>
          </div>
        </div>
        <FilterChips
          label="Order status"
          value={chip}
          onChange={(v) =>
            v === TO_VERIFY
              ? setParams({ toVerify: 'true', status: '' })
              : setParams({ status: v, toVerify: '' })
          }
          options={[
            { value: PAID, label: 'Paid' },
            { value: TO_VERIFY, label: 'Payments to verify' },
            ...STATUSES.map((s) => ({ value: s, label: humanize(s) })),
            { value: ALL, label: 'All' },
          ]}
        />
      </div>

      {outcome && (
        <Notice tone={outcome.ok ? 'success' : 'warning'} className="mb-6">
          {outcome.text}
        </Notice>
      )}

      {list.error ? (
        <ErrorState message={list.error} onRetry={list.reload} />
      ) : list.loading ? (
        <LoadingState rows={8} />
      ) : (
        <>
          <DataTable
            caption="Orders"
            rows={list.items}
            rowKey={(o) => o.id}
            rowHref={(o) => `/orders/${o.id}`}
            selection={{ selected, onChange: setSelected }}
            empty={
              <EmptyState
                spot="magnifier"
                title={
                  toVerify
                    ? 'Nothing to verify'
                    : chip === PAID
                      ? 'No paid orders yet'
                      : 'No orders found'
                }
                description={
                  toVerify
                    ? 'Manual payments show up here once a customer sends their transaction details.'
                    : 'Try a different filter or search.'
                }
              />
            }
            columns={[
              { key: 'number', header: 'Order', cell: (o) => `#${o.number}` },
              {
                key: 'customer',
                header: 'Customer',
                cell: (o) => (
                  <div className="min-w-0">
                    <p className="truncate">{o.customer.name ?? o.customer.email}</p>
                    {o.customer.name && (
                      <p className="text-ink-soft truncate text-sm">{o.customer.email}</p>
                    )}
                  </div>
                ),
              },
              {
                key: 'items',
                header: 'Items',
                hideOnMobile: true,
                cell: (o) => o.items.map((i) => i.productName).join(', '),
              },
              {
                key: 'payment',
                header: 'Payment',
                hideOnMobile: true,
                cell: (o) => (
                  <div className="flex items-center gap-2 whitespace-nowrap">
                    <StatusBadge status={o.paymentStatus} />
                    <span className="text-ink-soft text-sm">{PROVIDERS[o.provider]}</span>
                  </div>
                ),
              },
              {
                key: 'delivery',
                header: 'Delivery',
                hideOnMobile: true,
                cell: (o) => <StatusBadge status={deliveryStatusOf(o)} />,
              },
              { key: 'status', header: 'Status', cell: (o) => <StatusBadge status={o.status} /> },
              {
                key: 'date',
                header: 'Date',
                hideOnMobile: true,
                cell: (o) => formatDate(o.createdAt),
              },
              {
                key: 'total',
                header: 'Total',
                align: 'right',
                cell: (o) => formatMoney(o.total, o.currency, { free: 'Free' }),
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

      {picked.length > 0 && (
        <div className="sticky bottom-4 z-30 mt-6 flex justify-center">
          <div
            role="toolbar"
            aria-label="Bulk actions"
            className="bg-ink text-canvas flex flex-wrap items-center gap-2 rounded-[18px] px-3 py-2 shadow-2xl"
          >
            <span className="px-2 text-sm font-medium">{picked.length} selected</span>
            {BULK.map((b) => {
              const count = picked.filter(b.fits).length;
              if (!count) return null;
              return (
                <button
                  key={b.action}
                  type="button"
                  disabled={running !== null}
                  onClick={() =>
                    b.action === 'cancel' ? setConfirmCancel(true) : void runBulk(b.action)
                  }
                  className={
                    b.action === 'cancel'
                      ? 'rounded-pill bg-[var(--create)] px-3.5 py-1.5 text-sm font-medium text-white disabled:opacity-60'
                      : 'rounded-pill bg-canvas/15 hover:bg-canvas/25 px-3.5 py-1.5 text-sm font-medium disabled:opacity-60'
                  }
                >
                  {running === b.action ? 'Working…' : b.label}
                  {count !== picked.length && ` (${count})`}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setSelected(new Set())}
              className="text-canvas/70 hover:text-canvas px-2 text-sm"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmCancel}
        onOpenChange={setConfirmCancel}
        tone="danger"
        title={`Cancel ${picked.filter(BULK[3]!.fits).length} orders?`}
        description="Access is removed and each customer is emailed. Paid orders keep their payment: refund those from the order page."
        confirmLabel="Cancel orders"
        onConfirm={() => runBulk('cancel')}
      />
    </>
  );
}
