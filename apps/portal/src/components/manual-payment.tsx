'use client';

import { errorMessage, fieldErrors } from '@shimanto/sdk';
import { type OrderDetail, checkManualProof } from '@shimanto/types';
import { type ManualOrder, ManualPaymentPanel as Panel } from '@shimanto/ui';
import { api } from '@/lib/api';

/** Turns an API error into the form's message or per-field messages. */
export function readPaymentError(error: unknown) {
  const fields = fieldErrors(error);
  return { fields, message: Object.keys(fields).length ? null : errorMessage(error) };
}

/** The order page's manual payment block (the shared panel, wired to the customer API). */
export function ManualPaymentPanel({
  order,
  onChange,
}: {
  order: ManualOrder;
  onChange: (next: OrderDetail) => void;
}) {
  return (
    <Panel
      order={order}
      onChange={onChange}
      className="mb-8"
      upload={(form) =>
        api.upload<OrderDetail>(`/v1/account/orders/${order.number}/manual-payment`, form)
      }
      readError={readPaymentError}
      check={(input) => checkManualProof(order.manualPayment.method, input)}
    />
  );
}
