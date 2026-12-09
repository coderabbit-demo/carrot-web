import type { OrderStatus } from '../api/types';
import type { DateRange, ReportFilters } from './aggregate';

export const EMPTY_REPORT_FILTERS: ReportFilters = { range: { from: null, to: null }, statuses: [] };

export function withRange(filters: ReportFilters, range: Partial<DateRange>): ReportFilters {
  return { ...filters, range: { ...filters.range, ...range } };
}

/** Adds `status` if absent, removes it if present. */
export function toggleStatus(filters: ReportFilters, status: OrderStatus): ReportFilters {
  const has = filters.statuses.includes(status);
  const statuses = has ? filters.statuses.filter((s) => s !== status) : [...filters.statuses, status];
  return { ...filters, statuses };
}

export function hasActiveFilters(filters: ReportFilters): boolean {
  return filters.range.from !== null || filters.range.to !== null || filters.statuses.length > 0;
}
