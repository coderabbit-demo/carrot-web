import type { DateRange, OrderReportSummary } from './aggregate';

export interface PeriodComparison {
  revenueChangePct: number | null;
  orderCountChangePct: number | null;
  averageOrderValueChangePct: number | null;
}

/**
 * The period of equal length immediately before `range`, for a trend comparison.
 * Returns null when `range` is unbounded on either end — there's nothing equivalent to compare against.
 */
export function previousPeriod(range: DateRange): DateRange | null {
  if (!range.from || !range.to) return null;
  const from = new Date(range.from).getTime();
  const to = new Date(range.to).getTime();
  const span = to - from;
  if (span <= 0) return null;
  return { from: new Date(from - span).toISOString(), to: range.from };
}

function pctChange(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return ((current - previous) / previous) * 100;
}

export function comparePeriods(current: OrderReportSummary, previous: OrderReportSummary): PeriodComparison {
  return {
    revenueChangePct: pctChange(current.revenue.amount_minor, previous.revenue.amount_minor),
    orderCountChangePct: pctChange(current.orderCount, previous.orderCount),
    averageOrderValueChangePct: pctChange(
      current.averageOrderValue.amount_minor,
      previous.averageOrderValue.amount_minor,
    ),
  };
}
