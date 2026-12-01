'use client';

import { ApiError, createHttpClient, errorMessage, fieldErrors } from '@shimanto/sdk';
import { type OrderDetail, checkManualProof } from '@shimanto/types';
import { ManualPaymentPanel, type ManualOrder } from '@shimanto/ui';
import { useEffect, useState } from 'react';
import { PUBLIC_API_URL } from '@/lib/public-env';

const api = createHttpClient({ baseUrl: PUBLIC_API_URL });

function readError(error: unknown) {
  const fields = fieldErrors(error);
  return { fields, message: Object.keys(fields).length ? null : errorMessage(error) };
}

/**
 * On the thank-you page of a bKash / Nagad / bank order: how to pay and the form for the
 * transaction id and screenshot, right here (the buyer is signed in by checkout). If the order
 * can't be read (signed out, another browser), it shows `fallback` instead: a link to the order.
 */
export function ManualPaymentForm({
  orderNumber,
  fallback,
}: {
  orderNumber: string;
  fallback: React.ReactNode;
}) {
  const [order, setOrder] = useState<OrderDetail | null | 'none'>(null);

  useEffect(() => {
    let live = true;
    api
      .get<OrderDetail>(`/v1/account/orders/${orderNumber}`)
      .then((o) => live && setOrder(o.manualPayment ? o : 'none'))
      .catch((e: unknown) => {
        if (live) setOrder('none');
        if (!(e instanceof ApiError)) console.warn('Could not load the order', e);
      });
    return () => {
      live = false;
    };
  }, [orderNumber]);

  if (order === null) {
    return <div aria-hidden="true" className="bg-ink/[0.04] h-72 animate-pulse rounded-[20px]" />;
  }
  if (order === 'none' || !order.manualPayment) return <>{fallback}</>;

  return (
    <ManualPaymentPanel<OrderDetail>
      order={order as ManualOrder}
      onChange={(next) => setOrder(next)}
      upload={(form) =>
        api.upload<OrderDetail>(`/v1/account/orders/${orderNumber}/manual-payment`, form)
      }
      readError={readError}
      check={(input) => checkManualProof(order.manualPayment!.method, input)}
    />
  );
}
