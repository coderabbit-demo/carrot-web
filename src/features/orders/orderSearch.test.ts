import { describe, expect, it } from 'vitest';
import type { Order } from '../../lib/api/types';
import { matchesOrderSearch, searchOrders } from './orderSearch';

function order(partial: Partial<Order> & { id: string }): Order {
  return {
    number: `ORD-${partial.id}`,
    status: 'confirmed',
    lines: [],
    total: { amount_minor: 0, currency: 'USD' },
    invoice_id: null,
    failure_code: null,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    ...partial,
  };
}

describe('matchesOrderSearch', () => {
  it('matches everything for an empty or whitespace-only query', () => {
    const o = order({ id: '1' });
    expect(matchesOrderSearch(o, '')).toBe(true);
    expect(matchesOrderSearch(o, '   ')).toBe(true);
  });

  it('matches by order number, case-insensitively', () => {
    const o = order({ id: '1', number: 'ORD-100042' });
    expect(matchesOrderSearch(o, 'ord-100042')).toBe(true);
    expect(matchesOrderSearch(o, '100042')).toBe(true);
    expect(matchesOrderSearch(o, '100043')).toBe(false);
  });

  it('matches by status, case-insensitively', () => {
    const o = order({ id: '1', status: 'payment_failed' });
    expect(matchesOrderSearch(o, 'PAYMENT_FAILED')).toBe(true);
    expect(matchesOrderSearch(o, 'confirmed')).toBe(false);
  });
});

describe('searchOrders', () => {
  it('filters the list down to matching orders', () => {
    const orders = [
      order({ id: '1', number: 'ORD-100001', status: 'confirmed' }),
      order({ id: '2', number: 'ORD-100002', status: 'cancelled' }),
    ];
    expect(searchOrders(orders, 'cancelled').map((o) => o.id)).toEqual(['2']);
  });
});
