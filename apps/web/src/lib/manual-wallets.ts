import { postApiJson } from './server-api';

/** A mobile wallet a buyer can pay into by hand, as the store's checkout shows it. */
export interface ManualWallet {
  name: string;
  /** "bKash number: 01…" and the like, in the store's own words. */
  fields: Array<{ label: string; value: string }>;
  logoUrl: string | null;
  referenceLabel: string;
}

/**
 * The bKash / Nagad (any mobile wallet) details the store's checkout shows for a product, read
 * from a quote, which creates nothing. Empty when the store can't be reached, so a page never
 * shows a number the checkout doesn't.
 */
export async function getManualWallets(slug: string): Promise<ManualWallet[]> {
  const quote = await postApiJson(
    '/v1/checkout/quote',
    { items: [{ slug, quantity: 1 }] },
    { tags: ['products', `products:${slug}`], revalidate: 3600 },
  );
  const options = (quote as { paymentOptions?: unknown } | undefined)?.paymentOptions;
  if (!Array.isArray(options)) return [];
  return options.flatMap((option: unknown) => {
    const manual = (option as { manual?: Record<string, unknown> | null }).manual;
    if (!manual || manual.kind !== 'MOBILE_WALLET' || typeof manual.name !== 'string') return [];
    const fields = Array.isArray(manual.fields)
      ? (manual.fields as unknown[]).filter(
          (f): f is { label: string; value: string } =>
            typeof (f as { label?: unknown }).label === 'string' &&
            typeof (f as { value?: unknown }).value === 'string',
        )
      : [];
    return [
      {
        name: manual.name,
        fields,
        logoUrl: typeof manual.logoUrl === 'string' ? manual.logoUrl : null,
        referenceLabel:
          typeof manual.referenceLabel === 'string' ? manual.referenceLabel : 'Transaction ID',
      },
    ];
  });
}
