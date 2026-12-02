import { describe, expect, it } from 'vitest';
import { fulfillmentFor, staleDeliveries } from './status.js';

describe('staleDeliveries', () => {
  it('retires a failed GitHub delivery once the product delivers files instead', () => {
    const deliveries = [
      { id: 'gh', type: 'GITHUB' as const, status: 'FAILED' as const },
      { id: 'r2', type: 'R2' as const, status: 'READY' as const },
    ];
    expect(staleDeliveries(['R2'], deliveries).map((d) => d.id)).toEqual(['gh']);
  });

  it('keeps what the buyer already got, and every delivery the product still uses', () => {
    const deliveries = [
      { id: 'sent', type: 'GITHUB' as const, status: 'INVITATION_SENT' as const },
      { id: 'accepted', type: 'GITHUB' as const, status: 'ACCEPTED' as const },
      { id: 'files', type: 'R2' as const, status: 'FAILED' as const },
    ];
    expect(staleDeliveries(['R2'], deliveries)).toEqual([]);
  });

  it('lets the order complete once the stale delivery is retired', () => {
    expect(fulfillmentFor(['FAILED', 'READY'])).toBe('PARTIALLY_DELIVERED');
    expect(fulfillmentFor(['REVOKED', 'READY'])).toBe('COMPLETED');
  });
});
