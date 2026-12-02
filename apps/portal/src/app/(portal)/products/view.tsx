'use client';

import type { CustomerReview, DeliveryView, OwnedProduct } from '@shimanto/types';
import {
  ActionButton,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  formatDate,
  humanize,
} from '@shimanto/ui';
import Link from 'next/link';
import { CommunityLinks } from '@/components/community';
import { GuideLinks } from '@/components/setup-guide';
import { DeliveryBlock } from '@/components/delivery';
import { Panel } from '@/components/panel';
import { ReviewBlock } from '@/components/review';
import { SITE_URL } from '@/lib/config';
import { useApi } from '@/lib/use-api';

export function ProductsView() {
  const { data, error, loading, reload, setData } = useApi<OwnedProduct[]>('/v1/account/products');

  const replace = (next: DeliveryView) => {
    if (!data) return;
    setData(
      data.map((p) => ({
        ...p,
        deliveries: p.deliveries.map((d) => (d.id === next.id ? next : d)),
      })),
    );
  };

  const setReview = (productId: string, review: CustomerReview | null) => {
    if (!data) return;
    setData(data.map((p) => (p.productId === productId ? { ...p, review } : p)));
  };

  return (
    <>
      <PageHeader
        title="My products"
        description="Everything you own. Files download fresh every time; repository access is managed here too."
      />
      {loading && !data ? (
        <LoadingState rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void reload()} />
      ) : !data?.length ? (
        <EmptyState
          spot="toolbox"
          title="Nothing here yet"
          description="Products from your orders appear here as soon as they’re confirmed."
          action={<ActionButton href={`${SITE_URL}/products`}>Browse the store</ActionButton>}
        />
      ) : (
        <ul className="grid gap-6">
          {data.map((p) => (
            <li key={p.productId}>
              <Panel
                icon="box"
                title={p.name}
                description={
                  <>
                    {humanize(p.type)}
                    {p.version && ` · v${p.version}`} ·{' '}
                    <Link
                      href={`/orders/${p.orderNumber}`}
                      className="hover:text-ink underline underline-offset-4"
                    >
                      Order #{p.orderNumber}
                    </Link>{' '}
                    · {formatDate(p.purchasedAt)}
                  </>
                }
                actions={
                  <ActionButton
                    size="sm"
                    variant="ghost"
                    icon="chat"
                    href={`/support/new?product=${p.productId}`}
                  >
                    Get help
                  </ActionButton>
                }
                footer={
                  <ReviewBlock
                    productId={p.productId}
                    productName={p.name}
                    review={p.review}
                    onChange={(review) => setReview(p.productId, review)}
                  />
                }
              >
                {p.deliveries.length ? (
                  <div className="divide-ink/[0.07] grid divide-y [&>*]:py-5 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0">
                    {p.deliveries.map((d) => (
                      <DeliveryBlock key={d.id} delivery={d} onChange={replace} />
                    ))}
                  </div>
                ) : (
                  <p className="text-ink-soft text-[15px]">Preparing your delivery…</p>
                )}
                {p.setupGuideUrl ? (
                  <div className="border-ink/10 mt-5 grid gap-3 border-t pt-5">
                    <div>
                      <p className="text-[15px] font-medium">Set it up, step by step</p>
                      <p className="text-ink-soft text-sm">
                        A short guide with pictures, from the download to your first result.
                      </p>
                    </div>
                    <GuideLinks guides={[{ product: p.name, url: p.setupGuideUrl }]} />
                  </div>
                ) : null}
                {p.communityLinks?.length ? (
                  <div className="border-ink/10 mt-5 grid gap-3 border-t pt-5">
                    <div>
                      <p className="text-[15px] font-medium">Community</p>
                      <p className="text-ink-soft text-sm">
                        Ask questions, get help and meet other buyers. For customers only, so please
                        keep these invites to yourself.
                      </p>
                    </div>
                    <CommunityLinks links={p.communityLinks} />
                  </div>
                ) : null}
              </Panel>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
