import { describe, expect, it } from 'vitest';
import type { OrderReportSummary } from './aggregate';
import { comparePeriods, previousPeriod } from './comparePeriods';

function summary(partial: Partial<OrderReportSummary>): OrderReportSummary {
  return {
    orderCount: 0,
    revenue: { amount_minor: 0, currency: 'USD' },
    averageOrderValue: { amount_minor: 0, currency: 'USD' },
    byProduct: [],
    byDay: [],
    byWeek: [],
    byStatus: [],
    ...partial,
  };
}

describe('previousPeriod', () => {
  it('returns null when the range is unbounded', () => {
    expect(previousPeriod({ from: null, to: null })).toBeNull();
    expect(previousPeriod({ from: '2026-01-01T00:00:00.000Z', to: null })).toBeNull();
    expect(previousPeriod({ from: null, to: '2026-01-01T00:00:00.000Z' })).toBeNull();
  });

  it('returns null when the range is empty or inverted', () => {
    const iso = '2026-01-10T00:00:00.000Z';
    expect(previousPeriod({ from: iso, to: iso })).toBeNull();
    expect(previousPeriod({ from: '2026-01-10T00:00:00.000Z', to: '2026-01-01T00:00:00.000Z' })).toBeNull();
  });

  it('returns the equal-length window immediately before the range', () => {
    const range = { from: '2026-01-08T00:00:00.000Z', to: '2026-01-15T00:00:00.000Z' };
    const previous = previousPeriod(range);
    expect(previous).toEqual({ from: '2026-01-01T00:00:00.000Z', to: '2026-01-08T00:00:00.000Z' });
  });
});

describe('comparePeriods', () => {
  it('computes percent change for revenue, order count, and average order value', () => {
    const current = summary({
      orderCount: 20,
      revenue: { amount_minor: 2200, currency: 'USD' },
      averageOrderValue: { amount_minor: 110, currency: 'USD' },
    });
    const previous = summary({
      orderCount: 10,
      revenue: { amount_minor: 2000, currency: 'USD' },
      averageOrderValue: { amount_minor: 200, currency: 'USD' },
    });
    const comparison = comparePeriods(current, previous);
    expect(comparison.revenueChangePct).toBeCloseTo(10);
    expect(comparison.orderCountChangePct).toBeCloseTo(100);
    expect(comparison.averageOrderValueChangePct).toBeCloseTo(-45);
  });

  it('reports 0% change when both periods are zero', () => {
    const comparison = comparePeriods(summary({}), summary({}));
    expect(comparison.revenueChangePct).toBe(0);
    expect(comparison.orderCountChangePct).toBe(0);
  });

  it('returns null rather than dividing by zero when only the previous period is zero', () => {
    const current = summary({ orderCount: 5, revenue: { amount_minor: 500, currency: 'USD' } });
    const previous = summary({});
    const comparison = comparePeriods(current, previous);
    expect(comparison.revenueChangePct).toBeNull();
    expect(comparison.orderCountChangePct).toBeNull();
  });
});
