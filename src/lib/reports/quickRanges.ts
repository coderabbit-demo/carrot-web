import type { DateRange } from './aggregate';

export type QuickRangeKey = 'today' | 'last7' | 'last30' | 'thisMonth' | 'lastMonth';

export interface QuickRangeOption {
  key: QuickRangeKey;
  label: string;
}

export const QUICK_RANGE_OPTIONS: QuickRangeOption[] = [
  { key: 'today', label: 'Today' },
  { key: 'last7', label: 'Last 7 days' },
  { key: 'last30', label: 'Last 30 days' },
  { key: 'thisMonth', label: 'This month' },
  { key: 'lastMonth', label: 'Last month' },
];

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/** Resolves a named quick range to a concrete `DateRange`, relative to `now` (defaults to the current time). */
export function resolveQuickRange(key: QuickRangeKey, now: Date = new Date()): DateRange {
  switch (key) {
    case 'today': {
      const from = startOfDay(now);
      return { from: from.toISOString(), to: addDays(from, 1).toISOString() };
    }
    case 'last7': {
      const to = addDays(startOfDay(now), 1);
      return { from: addDays(to, -7).toISOString(), to: to.toISOString() };
    }
    case 'last30': {
      const to = addDays(startOfDay(now), 1);
      return { from: addDays(to, -30).toISOString(), to: to.toISOString() };
    }
    case 'thisMonth': {
      const from = startOfMonth(now);
      const to = new Date(from.getFullYear(), from.getMonth() + 1, 1);
      return { from: from.toISOString(), to: to.toISOString() };
    }
    case 'lastMonth': {
      const thisMonth = startOfMonth(now);
      const from = new Date(thisMonth.getFullYear(), thisMonth.getMonth() - 1, 1);
      return { from: from.toISOString(), to: thisMonth.toISOString() };
    }
    default: {
      const exhaustive: never = key;
      throw new Error(`unhandled quick range: ${exhaustive}`);
    }
  }
}
