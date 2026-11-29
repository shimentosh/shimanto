'use client';

import type { AdminReview, ReviewStatus } from '@shimanto/types';
import {
  ActionButton,
  EmptyState,
  ErrorState,
  FilterChips,
  LoadMore,
  LoadingState,
  Notice,
  PageHeader,
  SearchInput,
  Stars,
  StatusBadge,
  type StatusTone,
  formatRelative,
} from '@shimanto/ui';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { api } from '@/lib/api';
import { useAction } from '@/lib/use-action';
import { useDebounced, usePaged } from '@/lib/use-paged';

const STATUS: Record<ReviewStatus, { label: string; tone: StatusTone }> = {
  PENDING: { label: 'Waiting', tone: 'warning' },
  APPROVED: { label: 'Published', tone: 'success' },
  HIDDEN: { label: 'Hidden', tone: 'neutral' },
};

/**
 * Product reviews from customers. Nothing is public until it's approved here; approving or
 * hiding refreshes the product's pages on the site.
 */
export function ReviewsView() {
  const [status, setStatus] = useState<ReviewStatus | ''>('PENDING');
  const [q, setQ] = useState('');
  const query = useDebounced(q);
  const filter = useMemo(() => ({ status, q: query }), [status, query]);
  const list = usePaged<AdminReview>('/v1/admin/reviews', filter);
  const action = useAction();

  const setReviewStatus = async (review: AdminReview, next: ReviewStatus) => {
    const updated = await action.run(
      () => api.patch<AdminReview>(`/v1/admin/reviews/${review.id}`, { status: next }),
      {
        key: `${review.id}:${next}`,
        success:
          next === 'APPROVED'
            ? `Published on the ${review.product.name} page.`
            : `Hidden from the ${review.product.name} page.`,
      },
    );
    if (updated) list.update((r) => r.id === updated.id, updated);
  };

  return (
    <>
      <PageHeader
        title="Reviews"
        description="Written by customers who own the product. Nothing goes on the site until you approve it."
      />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <FilterChips
          label="Status"
          value={status}
          onChange={setStatus}
          options={[
            { value: 'PENDING', label: 'Waiting' },
            { value: 'APPROVED', label: 'Published' },
            { value: 'HIDDEN', label: 'Hidden' },
            { value: '', label: 'All' },
          ]}
        />
        <SearchInput
          className="w-full sm:w-80"
          placeholder="Search review, name, email or product"
          aria-label="Search reviews"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      {action.error && (
        <div className="mb-4">
          <Notice tone="danger">{action.error}</Notice>
        </div>
      )}
      {action.success && (
        <div className="mb-4">
          <Notice tone="success">{action.success}</Notice>
        </div>
      )}
      {list.error ? (
        <ErrorState message={list.error} onRetry={list.reload} />
      ) : list.loading ? (
        <LoadingState rows={4} />
      ) : !list.items.length ? (
        <EmptyState
          spot="coffee"
          title={status === 'PENDING' ? 'Nothing waiting' : 'No reviews'}
          description={
            status === 'PENDING'
              ? 'New reviews from customers show up here for you to approve.'
              : undefined
          }
        />
      ) : (
        <>
          <ul className="grid gap-4">
            {list.items.map((review) => {
              const badge = STATUS[review.status];
              return (
                <li key={review.id} className="ring-ink/10 grid gap-3 rounded-2xl p-5 ring-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <Stars rating={review.rating} />
                    <span className="font-medium">{review.product.name}</span>
                    <StatusBadge
                      status={review.status}
                      label={badge.label}
                      tone={badge.tone}
                      className="ml-auto"
                    />
                  </div>
                  <p className="text-[15px] leading-relaxed whitespace-pre-line">{review.body}</p>
                  <p className="text-ink-soft text-sm">
                    Shown as <span className="text-ink">{review.displayName}</span>
                    {review.headline && ` · ${review.headline}`}
                    {review.customer ? (
                      <>
                        {' · by '}
                        <Link
                          href={`/customers/${review.customer.id}`}
                          className="hover:text-ink underline underline-offset-4"
                        >
                          {review.customer.email}
                        </Link>
                      </>
                    ) : (
                      ` · added by an admin, via ${review.source ?? 'elsewhere'}`
                    )}
                    {' · '}
                    {formatRelative(review.updatedAt)}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {review.status !== 'APPROVED' && (
                      <ActionButton
                        size="sm"
                        icon="check"
                        loading={action.isBusy(`${review.id}:APPROVED`)}
                        onClick={() => void setReviewStatus(review, 'APPROVED')}
                      >
                        Approve
                      </ActionButton>
                    )}
                    {review.status !== 'HIDDEN' && (
                      <ActionButton
                        size="sm"
                        variant="secondary"
                        icon="eye"
                        loading={action.isBusy(`${review.id}:HIDDEN`)}
                        onClick={() => void setReviewStatus(review, 'HIDDEN')}
                      >
                        Hide
                      </ActionButton>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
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
