'use client';

import type { AdminProduct } from '@shimanto/types';
import {
  ActionButton,
  ConfirmDialog,
  CopyButton,
  ErrorState,
  LoadingState,
  Notice,
  PageHeader,
  StatusBadge,
  formatDate,
  formatMoney,
} from '@shimanto/ui';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { ProductForm } from '@/components/product-form';
import { api } from '@/lib/api';
import { SITE_URL } from '@/lib/config';
import { useAction } from '@/lib/use-action';
import { useApi } from '@/lib/use-api';

export function ProductView() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const created = params.get('created') === '1';
  const duplicated = params.get('duplicated') === '1';
  const router = useRouter();
  const {
    data: product,
    error,
    loading,
    reload,
    setData,
  } = useApi<AdminProduct>(`/v1/admin/products/${id}`);
  const action = useAction();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [formKey, setFormKey] = useState(0);

  if (loading && !product) return <LoadingState rows={8} />;
  if (error || !product)
    return <ErrorState title="Product not found" message={error ?? undefined} onRetry={reload} />;

  const setStatus = async (kind: 'publish' | 'unpublish' | 'archive') => {
    const res = await action.run(
      () => api.post<AdminProduct>(`/v1/admin/products/${product.id}/${kind}`),
      {
        key: kind,
        success:
          kind === 'publish'
            ? 'Published: it’s live in the store.'
            : kind === 'archive'
              ? 'Archived.'
              : 'Moved back to draft.',
      },
    );
    if (res) setData(res);
  };

  const duplicate = async () => {
    const copy = await action.run(
      () => api.post<AdminProduct>(`/v1/admin/products/${product.id}/duplicate`),
      { key: 'duplicate' },
    );
    if (copy) router.push(`/products/${copy.id}?duplicated=1`);
  };

  return (
    <>
      <PageHeader
        back={{ href: '/products', label: 'Products' }}
        eyebrow={
          <>
            <StatusBadge status={product.status} />
            <span>
              {formatMoney(product.price, product.currency, { free: 'Free' })} · {product.sales}{' '}
              sold
              {product.publishedAt && ` · published ${formatDate(product.publishedAt)}`}
            </span>
          </>
        }
        title={product.name}
        actions={
          <>
            {product.status === 'PUBLISHED' && (
              <ActionButton
                size="sm"
                variant="secondary"
                icon="external"
                href={`${SITE_URL}/products/${product.slug}`}
                external
              >
                View in store
              </ActionButton>
            )}
            {product.status !== 'PUBLISHED' && (
              <ActionButton
                size="sm"
                loading={action.isBusy('publish')}
                onClick={() => void setStatus('publish')}
              >
                Publish
              </ActionButton>
            )}
            {product.status === 'PUBLISHED' && (
              <ActionButton
                size="sm"
                variant="secondary"
                loading={action.isBusy('unpublish')}
                onClick={() => void setStatus('unpublish')}
              >
                Unpublish
              </ActionButton>
            )}
            <ActionButton
              size="sm"
              variant="secondary"
              icon="copy"
              loading={action.isBusy('duplicate')}
              onClick={() => void duplicate()}
            >
              Duplicate
            </ActionButton>
            {product.status !== 'ARCHIVED' && (
              <ActionButton
                size="sm"
                variant="ghost"
                loading={action.isBusy('archive')}
                onClick={() => void setStatus('archive')}
              >
                Archive
              </ActionButton>
            )}
            {product.sales === 0 && (
              <ActionButton
                size="sm"
                variant="ghost"
                icon="trash"
                onClick={() => setConfirmDelete(true)}
              >
                Delete
              </ActionButton>
            )}
          </>
        }
      />
      <div className="mb-6 grid gap-3">
        {product.status === 'PUBLISHED' && <ProductLinks slug={product.slug} />}
        {created && !action.success && !action.error && (
          <Notice tone="success">
            Product created as a draft. Add its files or repository, then publish.
          </Notice>
        )}
        {duplicated && !action.success && !action.error && (
          <Notice tone="success">
            A copy, saved as a draft. Change its URL slug and price, then publish.
          </Notice>
        )}
        {action.error && <Notice tone="danger">{action.error}</Notice>}
        {action.success && <Notice tone="success">{action.success}</Notice>}
      </div>
      <div className="max-w-3xl">
        <ProductForm
          key={formKey}
          product={product}
          onSaved={(saved) => {
            setData(saved);
            setFormKey((k) => k + 1);
          }}
          onFilesChanged={reload}
        />
      </div>
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Delete “${product.name}”?`}
        description="This can’t be undone. Products with orders can only be archived."
        confirmLabel="Delete product"
        tone="danger"
        onConfirm={async () => {
          const ok = await action.run(
            () => api.delete(`/v1/admin/products/${product.id}`).then(() => true),
            { key: 'delete' },
          );
          if (ok) router.replace('/products');
        }}
      />
    </>
  );
}

/**
 * Links to share a product, each with Copy and Open: its page, straight to checkout (the store's
 * cart: the product is already in it, automatic offers applied), and the same with ad tracking.
 */
function ProductLinks({ slug }: { slug: string }) {
  const links = [
    {
      label: 'Product page',
      hint: 'Its page in the store.',
      url: `${SITE_URL}/products/${slug}`,
    },
    {
      label: 'Checkout (cart)',
      hint: 'Straight to checkout with this product in the cart.',
      url: `${SITE_URL}/checkout?items=${slug}`,
    },
    {
      label: 'Checkout for Facebook ads',
      hint: 'The same, tagged so Analytics shows which sales came from your ads.',
      url: `${SITE_URL}/checkout?items=${slug}&utm_source=facebook&utm_medium=paid_social&utm_campaign=${slug}`,
    },
  ];
  return (
    <div className="ring-ink/10 rounded-2xl p-4 ring-1">
      <p className="text-sm font-medium">Links</p>
      <ul className="divide-ink/10 mt-2 divide-y">
        {links.map((link) => (
          <li key={link.label} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-medium">{link.label}</p>
              <p className="text-ink-soft text-sm">{link.hint}</p>
              <code className="text-ink-soft mt-1 block truncate font-mono text-[13px]">
                {link.url}
              </code>
            </div>
            <CopyButton value={link.url} label="Copy" />
            <ActionButton size="sm" variant="secondary" icon="external" href={link.url} external>
              Open
            </ActionButton>
          </li>
        ))}
      </ul>
    </div>
  );
}
