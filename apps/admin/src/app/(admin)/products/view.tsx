'use client';

import type { AdminProduct } from '@shimanto/types';
import {
  ActionButton,
  DataTable,
  EmptyState,
  ErrorState,
  FilterChips,
  Icon,
  LoadingState,
  PageHeader,
  SearchInput,
  StatusBadge,
  formatMoney,
  humanize,
} from '@shimanto/ui';
import Link from 'next/link';
import { useState, useSyncExternalStore } from 'react';
import { useApi } from '@/lib/use-api';

type ViewMode = 'grid' | 'list';
const VIEW_KEY = 'admin-products-view';

// The grid/list choice, remembered in this browser. Read through useSyncExternalStore so the
// server render (grid) and the stored choice never fight during hydration.
const viewStore = {
  subscribe(onChange: () => void) {
    window.addEventListener('storage', onChange);
    window.addEventListener('admin-products-view', onChange);
    return () => {
      window.removeEventListener('storage', onChange);
      window.removeEventListener('admin-products-view', onChange);
    };
  },
  // The list is the default; the grid only when chosen.
  get: (): ViewMode => (localStorage.getItem(VIEW_KEY) === 'grid' ? 'grid' : 'list'),
  set(mode: ViewMode) {
    localStorage.setItem(VIEW_KEY, mode);
    window.dispatchEvent(new Event('admin-products-view'));
  },
};

/** The cover, or a soft tile with the product's initial when there's none yet. */
function Cover({ product, className }: { product: AdminProduct; className?: string }) {
  return (
    <span
      className={`bg-canvas-2 ring-ink/10 relative block overflow-hidden ring-1 ${className ?? ''}`}
    >
      {product.cover ? (
        // eslint-disable-next-line @next/next/no-img-element -- admin thumbnails of R2 covers
        <img
          src={product.cover.url}
          alt=""
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <span className="text-ink-soft grid size-full place-items-center bg-gradient-to-br from-white/[0.06] to-transparent text-2xl font-medium">
          {product.name.slice(0, 1)}
        </span>
      )}
    </span>
  );
}

/** "$39" with "$49" struck through and "20% off" while a discount runs. */
function Price({ product }: { product: AdminProduct }) {
  const sale = product.compareAtPrice !== null && product.compareAtPrice > product.price;
  return (
    <span className="inline-flex flex-wrap items-baseline justify-end gap-x-2">
      <span className="font-medium tabular-nums">
        {formatMoney(product.price, product.currency, { free: 'Free' })}
      </span>
      {sale && (
        <>
          <s className="text-ink-soft text-sm tabular-nums">
            {formatMoney(product.compareAtPrice!, product.currency)}
          </s>
          <span className="text-build text-xs font-semibold">
            {Math.round((1 - product.price / product.compareAtPrice!) * 100)}% off
          </span>
        </>
      )}
    </span>
  );
}

function Tags({ product }: { product: AdminProduct }) {
  return (
    <>
      {product.featured && (
        <span className="rounded-pill bg-[#F5B83D]/15 px-2 py-0.5 text-xs font-medium text-[#F5B83D]">
          ★ Featured
        </span>
      )}
      {product.badge && (
        <span className="rounded-pill bg-ink/[0.07] px-2 py-0.5 text-xs font-medium">
          {product.badge}
        </span>
      )}
      {product.visibility === 'UNLISTED' && (
        <span className="rounded-pill text-ink-soft px-2 py-0.5 text-xs ring-1 ring-current/30">
          Unlisted
        </span>
      )}
    </>
  );
}

function Delivery({ product }: { product: AdminProduct }) {
  return (
    <span className="text-ink-soft inline-flex items-center gap-3 text-sm">
      {product.deliverFiles && (
        <span className="inline-flex items-center gap-1">
          <Icon name="file" className="size-4" />
          {product.files.length}
        </span>
      )}
      {product.deliverGithub && (
        <span className="inline-flex min-w-0 items-center gap-1">
          <Icon name="github" className="size-4 shrink-0" />
          <span className="truncate">{product.githubRepo ?? '—'}</span>
        </span>
      )}
      {product.deliverManual && (
        <span className="inline-flex items-center gap-1">
          <Icon name="send" className="size-3.5" /> By hand
        </span>
      )}
      {product.deliverLicense && (
        <span className="inline-flex items-center gap-1">
          <Icon name="key" className="size-3.5" /> {product.licenseProduct ?? 'License'}
        </span>
      )}
      {!product.deliverFiles &&
        !product.deliverGithub &&
        !product.deliverManual &&
        !product.deliverLicense &&
        '—'}
    </span>
  );
}

function ProductGrid({ rows }: { rows: AdminProduct[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {rows.map((p) => (
        <li key={p.id}>
          <Link
            href={`/products/${p.id}`}
            className="group rounded-card ring-ink/10 hover:ring-ink/25 focus-visible:ring-ink block overflow-hidden ring-1 transition-shadow hover:shadow-[0_24px_50px_-30px_rgba(0,0,0,0.8)]"
          >
            <span className="relative block">
              <Cover product={p} className="aspect-[16/10] w-full" />
              <span className="absolute top-3 left-3">
                <StatusBadge status={p.status} />
              </span>
            </span>
            <span className="block p-5">
              <span className="flex items-start justify-between gap-3">
                <span className="min-w-0">
                  <span className="block truncate text-lg font-medium tracking-[-0.02em]">
                    {p.name}
                  </span>
                  <span className="text-ink-soft block truncate text-sm">/{p.slug}</span>
                </span>
                <Price product={p} />
              </span>
              <span className="mt-3 flex flex-wrap gap-1.5">
                <Tags product={p} />
              </span>
              <span className="border-ink/10 mt-4 flex items-center justify-between gap-3 border-t pt-4 text-sm">
                <span className="text-ink-soft">
                  {humanize(p.type)} ·{' '}
                  <span className="text-ink font-medium tabular-nums">{p.sales}</span>{' '}
                  {p.sales === 1 ? 'sale' : 'sales'}
                </span>
                <Delivery product={p} />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ProductsView() {
  const { data, error, loading, reload } = useApi<AdminProduct[]>('/v1/admin/products');
  const [status, setStatus] = useState<'' | 'PUBLISHED' | 'DRAFT' | 'ARCHIVED'>('PUBLISHED');
  const [q, setQ] = useState('');
  const view = useSyncExternalStore(viewStore.subscribe, viewStore.get, (): ViewMode => 'list');

  const rows = (data ?? []).filter(
    (p) =>
      (!status || p.status === status) &&
      (!q || `${p.name} ${p.slug}`.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <>
      <PageHeader
        title="Products"
        description="Software, digital products and source code. Each one is delivered as private files, a GitHub repository, or both."
        actions={
          <ActionButton icon="plus" href="/products/new">
            New product
          </ActionButton>
        }
      />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <FilterChips
          label="Status"
          value={status}
          onChange={setStatus}
          options={[
            { value: '', label: 'All' },
            { value: 'PUBLISHED', label: 'Published' },
            { value: 'DRAFT', label: 'Draft' },
            { value: 'ARCHIVED', label: 'Archived' },
          ]}
        />
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <SearchInput
            className="w-full sm:w-72"
            placeholder="Search products"
            aria-label="Search products"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <div
            role="group"
            aria-label="View"
            className="bg-ink/[0.05] flex shrink-0 rounded-full p-1"
          >
            {(['grid', 'list'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={view === mode}
                aria-label={mode === 'grid' ? 'Grid view' : 'List view'}
                onClick={() => viewStore.set(mode)}
                className={`grid size-9 place-items-center rounded-full transition-colors ${view === mode ? 'bg-canvas text-ink shadow-sm' : 'text-ink-soft hover:text-ink'}`}
              >
                <Icon name={mode === 'grid' ? 'grid' : 'list'} className="size-4" />
              </button>
            ))}
          </div>
        </div>
      </div>
      {loading && !data ? (
        <LoadingState rows={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : view === 'grid' && rows.length > 0 ? (
        <ProductGrid rows={rows} />
      ) : (
        <DataTable
          caption="Products"
          rows={rows}
          rowKey={(p) => p.id}
          rowHref={(p) => `/products/${p.id}`}
          empty={
            <EmptyState
              spot="toolbox"
              title={data?.length ? 'No products match' : 'No products yet'}
              description={
                data?.length
                  ? 'Try another filter.'
                  : 'Create your first product, attach its files or repository, and publish it.'
              }
              action={
                !data?.length && <ActionButton href="/products/new">New product</ActionButton>
              }
            />
          }
          columns={[
            {
              key: 'name',
              header: 'Product',
              cell: (p) => (
                <div className="flex min-w-0 items-center gap-4">
                  <Cover product={p} className="aspect-[16/10] w-20 shrink-0 rounded-lg" />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{p.name}</p>
                    <p className="text-ink-soft mt-0.5 flex flex-wrap items-center gap-1.5 text-sm font-normal">
                      <span className="truncate">/{p.slug}</span>
                      <Tags product={p} />
                    </p>
                  </div>
                </div>
              ),
            },
            { key: 'type', header: 'Type', hideOnMobile: true, cell: (p) => humanize(p.type) },
            {
              key: 'delivery',
              header: 'Delivery',
              hideOnMobile: true,
              cell: (p) => <Delivery product={p} />,
            },
            {
              key: 'sales',
              header: 'Sales',
              align: 'right',
              hideOnMobile: true,
              cell: (p) => p.sales,
            },
            { key: 'status', header: 'Status', cell: (p) => <StatusBadge status={p.status} /> },
            {
              key: 'price',
              header: 'Price',
              align: 'right',
              cell: (p) => <Price product={p} />,
            },
          ]}
        />
      )}
    </>
  );
}
