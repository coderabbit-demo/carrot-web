import { describe, expect, it } from 'vitest';
import type { Order } from '../api/types';
import { buildOrderReport, filterOrders, summarizeOrders } from './aggregate';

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

const carrots = {
  product_id: 'prod-carrots',
  sku: 'CRT-001',
  name: 'Classic Carrots',
  quantity_kg: 10,
  unit_price: { amount_minor: 150, currency: 'USD' },
  line_total: { amount_minor: 1500, currency: 'USD' },
};

const purple = {
  product_id: 'prod-purple',
  sku: 'CRT-002',
  name: 'Purple Carrots',
  quantity_kg: 4,
  unit_price: { amount_minor: 300, currency: 'USD' },
  line_total: { amount_minor: 1200, currency: 'USD' },
};

describe('filterOrders', () => {
  const orders = [
    order({ id: '1', status: 'confirmed', created_at: '2026-01-05T10:00:00.000Z' }),
    order({ id: '2', status: 'cancelled', created_at: '2026-01-06T10:00:00.000Z' }),
    order({ id: '3', status: 'confirmed', created_at: '2026-01-10T10:00:00.000Z' }),
  ];

  it('keeps everything when no filters are set', () => {
    expect(filterOrders(orders, { range: { from: null, to: null }, statuses: [] })).toHaveLength(3);
  });

  it('filters by status', () => {
    const result = filterOrders(orders, { range: { from: null, to: null }, statuses: ['cancelled'] });
    expect(result.map((o) => o.id)).toEqual(['2']);
  });

  it('filters by an inclusive-from, exclusive-to range', () => {
    const result = filterOrders(orders, {
      range: { from: '2026-01-05T10:00:00.000Z', to: '2026-01-10T10:00:00.000Z' },
      statuses: [],
    });
    expect(result.map((o) => o.id)).toEqual(['1', '2']);
  });

  it('combines status and range filters', () => {
    const result = filterOrders(orders, {
      range: { from: '2026-01-01T00:00:00.000Z', to: null },
      statuses: ['confirmed'],
    });
    expect(result.map((o) => o.id)).toEqual(['1', '3']);
  });
});

describe('summarizeOrders', () => {
  it('returns zeros for an empty list', () => {
    const summary = summarizeOrders([]);
    expect(summary.orderCount).toBe(0);
    expect(summary.revenue).toEqual({ amount_minor: 0, currency: 'USD' });
    expect(summary.averageOrderValue).toEqual({ amount_minor: 0, currency: 'USD' });
    expect(summary.byProduct).toEqual([]);
    expect(summary.byDay).toEqual([]);
    expect(summary.byWeek).toEqual([]);
    expect(summary.byStatus).toEqual([]);
  });

  it('totals revenue and average order value', () => {
    const summary = summarizeOrders([
      order({ id: '1', total: { amount_minor: 1000, currency: 'USD' } }),
      order({ id: '2', total: { amount_minor: 2001, currency: 'USD' } }),
    ]);
    expect(summary.orderCount).toBe(2);
    expect(summary.revenue).toEqual({ amount_minor: 3001, currency: 'USD' });
    expect(summary.averageOrderValue).toEqual({ amount_minor: 1501, currency: 'USD' });
  });

  it('groups per-product totals and sorts by revenue descending', () => {
    const summary = summarizeOrders([
      order({ id: '1', lines: [carrots], total: { amount_minor: 1500, currency: 'USD' } }),
      order({ id: '2', lines: [carrots, purple], total: { amount_minor: 2700, currency: 'USD' } }),
    ]);
    expect(summary.byProduct).toHaveLength(2);
    expect(summary.byProduct[0]).toMatchObject({
      productId: 'prod-carrots',
      orderCount: 2,
      quantityKg: 20,
      revenue: { amount_minor: 3000, currency: 'USD' },
    });
    expect(summary.byProduct[1]).toMatchObject({
      productId: 'prod-purple',
      orderCount: 1,
      quantityKg: 4,
      revenue: { amount_minor: 1200, currency: 'USD' },
    });
  });

  it('groups totals by local day and sorts chronologically', () => {
    const summary = summarizeOrders([
      order({ id: '1', created_at: '2026-02-02T08:00:00.000Z', total: { amount_minor: 500, currency: 'USD' } }),
      order({ id: '2', created_at: '2026-02-01T08:00:00.000Z', total: { amount_minor: 700, currency: 'USD' } }),
      order({ id: '3', created_at: '2026-02-01T20:00:00.000Z', total: { amount_minor: 300, currency: 'USD' } }),
    ]);
    expect(summary.byDay.map((d) => d.date)).toEqual(['2026-02-01', '2026-02-02']);
    expect(summary.byDay[0].orderCount).toBe(2);
    expect(summary.byDay[0].revenue).toEqual({ amount_minor: 1000, currency: 'USD' });
  });

  it('groups totals by the Monday-starting local week and sorts chronologically', () => {
    const summary = summarizeOrders([
      // Sunday, 2026-02-01 -> belongs to the week starting Monday 2026-01-26.
      order({ id: '1', created_at: '2026-02-01T08:00:00.000Z', total: { amount_minor: 100, currency: 'USD' } }),
      // Monday, 2026-02-02 -> starts a new week.
      order({ id: '2', created_at: '2026-02-02T08:00:00.000Z', total: { amount_minor: 200, currency: 'USD' } }),
      // Wednesday, 2026-02-04 -> same week as id 2.
      order({ id: '3', created_at: '2026-02-04T08:00:00.000Z', total: { amount_minor: 300, currency: 'USD' } }),
    ]);
    expect(summary.byWeek.map((w) => w.weekStart)).toEqual(['2026-01-26', '2026-02-02']);
    expect(summary.byWeek[1]).toMatchObject({ orderCount: 2, revenue: { amount_minor: 500, currency: 'USD' } });
  });

  it('groups by status in a fixed, pipeline order rather than first-seen order', () => {
    const summary = summarizeOrders([
      order({ id: '1', status: 'cancelled' }),
      order({ id: '2', status: 'pending' }),
      order({ id: '3', status: 'confirmed' }),
    ]);
    expect(summary.byStatus.map((s) => s.status)).toEqual(['pending', 'confirmed', 'cancelled']);
  });

  it('throws when orders mix currencies, matching the underlying money.sum guard', () => {
    expect(() =>
      summarizeOrders([
        order({ id: '1', total: { amount_minor: 100, currency: 'USD' } }),
        order({ id: '2', total: { amount_minor: 100, currency: 'EUR' } }),
      ]),
    ).toThrow(RangeError);
  });
});

describe('buildOrderReport', () => {
  it('filters before summarizing', () => {
    const orders = [
      order({ id: '1', status: 'confirmed', total: { amount_minor: 1000, currency: 'USD' } }),
      order({ id: '2', status: 'cancelled', total: { amount_minor: 5000, currency: 'USD' } }),
    ];
    const report = buildOrderReport(orders, { range: { from: null, to: null }, statuses: ['confirmed'] });
    expect(report.orderCount).toBe(1);
    expect(report.revenue).toEqual({ amount_minor: 1000, currency: 'USD' });
  });
});
