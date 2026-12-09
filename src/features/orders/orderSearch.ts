import type { Order } from '../../lib/api/types';

/** Matches `query` against an order's number or status, case-insensitively. */
export function matchesOrderSearch(order: Order, query: string): boolean {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return true;
  return order.number.toLowerCase().includes(trimmed) || order.status.toLowerCase().includes(trimmed);
}

export function searchOrders(orders: Order[], query: string): Order[] {
  return orders.filter((order) => matchesOrderSearch(order, query));
}
