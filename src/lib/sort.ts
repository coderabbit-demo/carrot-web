export type SortDirection = 'asc' | 'desc';

export interface SortState<K extends string> {
  key: K;
  direction: SortDirection;
}

/**
 * Clicking the active column's header flips its direction; clicking a different
 * column switches to it, starting ascending.
 */
export function nextSortState<K extends string>(current: SortState<K> | null, key: K): SortState<K> {
  if (current?.key === key) {
    return { key, direction: current.direction === 'asc' ? 'desc' : 'asc' };
  }
  return { key, direction: 'asc' };
}

/** Stable sort of `rows` by the value `by` extracts, honoring `direction`. Does not mutate `rows`. */
export function sortRows<T, K extends string>(
  rows: T[],
  sort: SortState<K> | null,
  by: (row: T, key: K) => string | number,
): T[] {
  if (!sort) return rows;
  const sign = sort.direction === 'asc' ? 1 : -1;
  return rows
    .map((row, index) => ({ row, index }))
    .sort((a, b) => {
      const av = by(a.row, sort.key);
      const bv = by(b.row, sort.key);
      if (av < bv) return -1 * sign;
      if (av > bv) return 1 * sign;
      return a.index - b.index;
    })
    .map(({ row }) => row);
}
