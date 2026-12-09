import type { LineItem, Money, Order, OrderStatus } from '../api/types';
import { sum } from '../money';

export interface DateRange {
  /** Inclusive, ISO date-time. */
  from: string | null;
  /** Exclusive, ISO date-time. */
  to: string | null;
}

export interface ReportFilters {
  range: DateRange;
  statuses: OrderStatus[];
}

export interface ProductTotal {
  productId: string;
  sku: string;
  name: string;
  orderCount: number;
  quantityKg: number;
  revenue: Money;
}

export interface DailyTotal {
  /** `YYYY-MM-DD`, in the viewer's local time zone. */
  date: string;
  orderCount: number;
  revenue: Money;
}

export interface WeeklyTotal {
  /** `YYYY-MM-DD` of the Monday that starts the week, in the viewer's local time zone. */
  weekStart: string;
  orderCount: number;
  revenue: Money;
}

export interface StatusTotal {
  status: OrderStatus;
  orderCount: number;
  revenue: Money;
}

export interface OrderReportSummary {
  orderCount: number;
  revenue: Money;
  averageOrderValue: Money;
  byProduct: ProductTotal[];
  byDay: DailyTotal[];
  byWeek: WeeklyTotal[];
  byStatus: StatusTotal[];
}

const DEFAULT_CURRENCY = 'USD';

function currencyOf(orders: Order[]): string {
  return orders.find((o) => o.total.currency)?.total.currency ?? DEFAULT_CURRENCY;
}

function isWithinRange(iso: string, range: DateRange): boolean {
  const time = new Date(iso).getTime();
  if (range.from && time < new Date(range.from).getTime()) return false;
  if (range.to && time >= new Date(range.to).getTime()) return false;
  return true;
}

/** Narrows `orders` to those matching every filter in `filters`. All filters are AND'd together. */
export function filterOrders(orders: Order[], filters: ReportFilters): Order[] {
  const statusSet = filters.statuses.length > 0 ? new Set(filters.statuses) : null;
  return orders.filter((order) => {
    if (statusSet && !statusSet.has(order.status)) return false;
    if (!isWithinRange(order.created_at, filters.range)) return false;
    return true;
  });
}

function localDateKey(iso: string): string {
  const d = new Date(iso);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function groupByProduct(orders: Order[], currency: string): ProductTotal[] {
  const byId = new Map<string, { line: LineItem; orderCount: number; quantityKg: number; totals: Money[] }>();
  for (const order of orders) {
    for (const line of order.lines) {
      const existing = byId.get(line.product_id);
      if (existing) {
        existing.orderCount += 1;
        existing.quantityKg += line.quantity_kg;
        existing.totals.push(line.line_total);
      } else {
        byId.set(line.product_id, {
          line,
          orderCount: 1,
          quantityKg: line.quantity_kg,
          totals: [line.line_total],
        });
      }
    }
  }
  return Array.from(byId.values())
    .map(({ line, orderCount, quantityKg, totals }) => ({
      productId: line.product_id,
      sku: line.sku,
      name: line.name,
      orderCount,
      quantityKg,
      revenue: sum(totals, currency),
    }))
    .sort((a, b) => b.revenue.amount_minor - a.revenue.amount_minor);
}

function groupByDay(orders: Order[], currency: string): DailyTotal[] {
  const byDay = new Map<string, { orderCount: number; totals: Money[] }>();
  for (const order of orders) {
    const key = localDateKey(order.created_at);
    const existing = byDay.get(key);
    if (existing) {
      existing.orderCount += 1;
      existing.totals.push(order.total);
    } else {
      byDay.set(key, { orderCount: 1, totals: [order.total] });
    }
  }
  return Array.from(byDay.entries())
    .map(([date, { orderCount, totals }]) => ({
      date,
      orderCount,
      revenue: sum(totals, currency),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** `YYYY-MM-DD` of the Monday on or before `iso`'s local date. */
function weekStartKey(iso: string): string {
  const d = new Date(iso);
  const local = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const isoWeekday = local.getDay() === 0 ? 7 : local.getDay();
  local.setDate(local.getDate() - (isoWeekday - 1));
  const year = local.getFullYear();
  const month = String(local.getMonth() + 1).padStart(2, '0');
  const day = String(local.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function groupByWeek(orders: Order[], currency: string): WeeklyTotal[] {
  const byWeek = new Map<string, { orderCount: number; totals: Money[] }>();
  for (const order of orders) {
    const key = weekStartKey(order.created_at);
    const existing = byWeek.get(key);
    if (existing) {
      existing.orderCount += 1;
      existing.totals.push(order.total);
    } else {
      byWeek.set(key, { orderCount: 1, totals: [order.total] });
    }
  }
  return Array.from(byWeek.entries())
    .map(([weekStart, { orderCount, totals }]) => ({
      weekStart,
      orderCount,
      revenue: sum(totals, currency),
    }))
    .sort((a, b) => a.weekStart.localeCompare(b.weekStart));
}

const ALL_STATUSES: OrderStatus[] = [
  'pending',
  'payment_pending',
  'confirmed',
  'payment_failed',
  'cancelled',
  'review_required',
];

function groupByStatus(orders: Order[], currency: string): StatusTotal[] {
  const byStatus = new Map<OrderStatus, { orderCount: number; totals: Money[] }>();
  for (const order of orders) {
    const existing = byStatus.get(order.status);
    if (existing) {
      existing.orderCount += 1;
      existing.totals.push(order.total);
    } else {
      byStatus.set(order.status, { orderCount: 1, totals: [order.total] });
    }
  }
  return ALL_STATUSES.filter((status) => byStatus.has(status)).map((status) => {
    const { orderCount, totals } = byStatus.get(status)!;
    return { status, orderCount, revenue: sum(totals, currency) };
  });
}

/** Builds the report summary for `orders`, which the caller has already filtered. */
export function summarizeOrders(orders: Order[]): OrderReportSummary {
  const currency = currencyOf(orders);
  const revenue = sum(
    orders.map((o) => o.total),
    currency,
  );
  const averageOrderValue: Money = {
    amount_minor: orders.length === 0 ? 0 : Math.round(revenue.amount_minor / orders.length),
    currency,
  };
  return {
    orderCount: orders.length,
    revenue,
    averageOrderValue,
    byProduct: groupByProduct(orders, currency),
    byDay: groupByDay(orders, currency),
    byWeek: groupByWeek(orders, currency),
    byStatus: groupByStatus(orders, currency),
  };
}

/** Convenience wrapper: filters then summarizes in one call. */
export function buildOrderReport(orders: Order[], filters: ReportFilters): OrderReportSummary {
  return summarizeOrders(filterOrders(orders, filters));
}
