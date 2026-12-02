import type { AdminOrderSummary } from '@shimanto/types';

/**
 * The delivery status to show for an order. A cancelled or refunded order has no delivery to
 * wait for, so it reads as the order does instead of a leftover "Pending" or "Processing".
 */
export function deliveryStatusOf(
  order: Pick<AdminOrderSummary, 'status' | 'fulfillmentStatus'>,
): string {
  return order.status === 'CANCELLED' || order.status === 'REFUNDED'
    ? order.status
    : order.fulfillmentStatus;
}
