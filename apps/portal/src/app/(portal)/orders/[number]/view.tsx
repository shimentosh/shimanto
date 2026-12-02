'use client';

import type { DeliveryView, OrderDetail } from '@shimanto/types';
import {
  ActionButton,
  ErrorState,
  LoadingState,
  Notice,
  OrderSummary,
  PageHeader,
  StatusBadge,
  formatDateTime,
  humanize,
} from '@shimanto/ui';
import { useParams } from 'next/navigation';
import { CommunityPanel } from '@/components/community';
import { GuidePanel } from '@/components/setup-guide';
import { DeliveryBlock } from '@/components/delivery';
import { ManualPaymentPanel } from '@/components/manual-payment';
import { Facts, Panel } from '@/components/panel';
import { useApi } from '@/lib/use-api';

const paymentText: Record<string, string> = {
  PAID: 'Paid',
  NOT_REQUIRED: 'No payment needed',
  PENDING: 'Awaiting payment',
  FAILED: 'Payment failed',
  REFUNDED: 'Refunded',
};

export function OrderView() {
  const { number } = useParams<{ number: string }>();
  const {
    data: order,
    error,
    loading,
    reload,
    setData,
  } = useApi<OrderDetail>(`/v1/account/orders/${number}`);

  const replaceDelivery = (next: DeliveryView) => {
    if (!order) return;
    setData({ ...order, deliveries: order.deliveries.map((d) => (d.id === next.id ? next : d)) });
    void reload();
  };

  if (loading && !order) return <LoadingState rows={6} />;
  if (error || !order)
    return (
      <ErrorState
        title="Order not found"
        message={error ?? undefined}
        onRetry={() => void reload()}
      />
    );

  const byItem = new Map<string, DeliveryView[]>();
  for (const d of order.deliveries)
    byItem.set(d.productId, [...(byItem.get(d.productId) ?? []), d]);
  const active = ['PAID', 'PROCESSING', 'COMPLETED'].includes(order.status);

  return (
    <>
      <PageHeader
        back={{ href: '/orders', label: 'All orders' }}
        eyebrow={
          <>
            <StatusBadge status={order.status} />
            <span>Placed {formatDateTime(order.createdAt)}</span>
          </>
        }
        title={`Order #${order.number}`}
        actions={
          <ActionButton
            variant="secondary"
            size="sm"
            icon="chat"
            href={`/support/new?order=${order.id}`}
          >
            Get help with this order
          </ActionButton>
        }
      />

      {order.manualPayment ? (
        <ManualPaymentPanel
          order={{ ...order, manualPayment: order.manualPayment }}
          onChange={setData}
        />
      ) : (
        order.status === 'PENDING' &&
        order.paymentStatus === 'PENDING' && (
          <Notice tone="info" className="mb-6" title="Waiting for payment confirmation">
            This usually takes a few seconds. We’ll email you as soon as the payment is confirmed.
          </Notice>
        )
      )}
      {order.status === 'CANCELLED' && (
        <Notice tone="warning" className="mb-6">
          This order was cancelled, so its products are no longer available.
        </Notice>
      )}
      {order.status === 'REFUNDED' && (
        <Notice tone="info" className="mb-6">
          This order was refunded, so its products are no longer available.
        </Notice>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid min-w-0 gap-6">
          {order.items.map((item) => {
            const deliveries = byItem.get(item.productId) ?? [];
            return (
              <Panel
                key={item.id}
                icon="box"
                title={item.productName}
                description={
                  active
                    ? `${humanize(item.productType)} · download your files and manage access here`
                    : humanize(item.productType)
                }
              >
                {deliveries.length ? (
                  <div className="divide-ink/[0.07] grid divide-y [&>*]:py-5 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0">
                    {deliveries.map((d) => (
                      <DeliveryBlock key={d.id} delivery={d} onChange={replaceDelivery} />
                    ))}
                  </div>
                ) : (
                  <p className="text-ink-soft text-[15px]">
                    {active
                      ? 'Preparing your delivery…'
                      : 'Delivery starts once the payment is confirmed.'}
                  </p>
                )}
              </Panel>
            );
          })}
          {/* Sent by the API only while the order is paid or confirmed. */}
          <GuidePanel guides={order.guides ?? []} />
          <CommunityPanel links={order.community ?? []} />
        </div>

        <Panel icon="receipt" title="Summary" className="lg:sticky lg:top-6">
          <OrderSummary
            currency={order.currency}
            subtotal={order.subtotal}
            discount={order.discount}
            total={order.total}
            couponCode={order.couponCode}
            lines={order.items.map((i) => ({
              id: i.id,
              name: i.productName,
              quantity: i.quantity,
              unitPrice: i.unitPrice,
              discount: i.discount,
              total: i.total,
            }))}
          />
          <div className="border-ink/10 mt-5 border-t pt-5">
            <Facts
              items={[
                {
                  label: 'Payment',
                  value: paymentText[order.paymentStatus] ?? humanize(order.paymentStatus),
                },
                order.paidAt ? { label: 'Paid on', value: formatDateTime(order.paidAt) } : null,
                { label: 'Delivery', value: <StatusBadge status={order.fulfillmentStatus} /> },
              ]}
            />
          </div>
        </Panel>
      </div>
    </>
  );
}
