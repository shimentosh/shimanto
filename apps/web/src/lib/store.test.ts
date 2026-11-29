import { describe, expect, it } from 'vitest';
import { type StoreProduct, livePrice } from './store';

const base = {
  slug: 'content-os',
  name: 'Content OS',
  amount: 4900,
  currency: 'USD',
  priceLabel: '$49',
  fromPrice: false,
  status: 'available',
} as unknown as StoreProduct;

describe('livePrice', () => {
  it('is the list price, with any compare-at price struck through', () => {
    expect(livePrice(base)).toEqual({ label: '$49', amount: 4900 });
    expect(livePrice({ ...base, wasLabel: '$99', wasAmount: 9900, saving: 51 })).toMatchObject({
      label: '$49',
      wasLabel: '$99',
      saving: 51,
    });
  });

  it('charges a running offer, striking the regular price and counting what is left', () => {
    const live = livePrice({
      ...base,
      offer: {
        amount: 3900,
        priceLabel: '$39',
        limit: 100,
        remaining: 37,
        endsAt: null,
        label: 'Early-bird',
      },
    });
    expect(live).toEqual({
      label: '$39',
      amount: 3900,
      wasLabel: '$49',
      saving: 20,
      note: 'Early-bird · 37 of 100 left',
    });
  });

  it('strikes the compare-at price when there is one, and leaves the note out with no limit', () => {
    const live = livePrice({
      ...base,
      wasAmount: 9900,
      offer: { amount: 3900, priceLabel: '$39', limit: null, remaining: null, endsAt: null },
    });
    expect(live).toMatchObject({ wasLabel: '$99', saving: 61, note: undefined });
  });
});
