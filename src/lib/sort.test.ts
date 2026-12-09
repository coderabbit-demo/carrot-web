import { describe, expect, it } from 'vitest';
import { nextSortState, sortRows } from './sort';
import type { SortState } from './sort';

describe('nextSortState', () => {
  it('starts ascending when sorting a column for the first time', () => {
    expect(nextSortState(null, 'name')).toEqual({ key: 'name', direction: 'asc' });
  });

  it('flips direction when clicking the already-active column', () => {
    const state: SortState<'name'> = { key: 'name', direction: 'asc' };
    expect(nextSortState(state, 'name')).toEqual({ key: 'name', direction: 'desc' });
    expect(nextSortState({ key: 'name', direction: 'desc' }, 'name')).toEqual({ key: 'name', direction: 'asc' });
  });

  it('switches to a new column starting ascending', () => {
    const state: SortState<'name' | 'revenue'> = { key: 'name', direction: 'desc' };
    expect(nextSortState(state, 'revenue')).toEqual({ key: 'revenue', direction: 'asc' });
  });
});

describe('sortRows', () => {
  const rows = [
    { name: 'Purple', revenue: 10 },
    { name: 'Classic', revenue: 30 },
    { name: 'Baby', revenue: 20 },
  ];

  it('returns rows unchanged when there is no sort', () => {
    expect(sortRows(rows, null, (r, k) => r[k as keyof typeof r])).toEqual(rows);
  });

  it('sorts ascending by a string field', () => {
    const sorted = sortRows(rows, { key: 'name', direction: 'asc' }, (r, k) => r[k as keyof typeof r]);
    expect(sorted.map((r) => r.name)).toEqual(['Baby', 'Classic', 'Purple']);
  });

  it('sorts descending by a numeric field', () => {
    const sorted = sortRows(rows, { key: 'revenue', direction: 'desc' }, (r, k) => r[k as keyof typeof r]);
    expect(sorted.map((r) => r.revenue)).toEqual([30, 20, 10]);
  });

  it('does not mutate the input array', () => {
    const copy = [...rows];
    sortRows(rows, { key: 'name', direction: 'asc' }, (r, k) => r[k as keyof typeof r]);
    expect(rows).toEqual(copy);
  });

  it('is stable for equal keys', () => {
    const tied = [
      { name: 'A', group: 1, order: 'first' },
      { name: 'A', group: 1, order: 'second' },
    ];
    const sorted = sortRows(tied, { key: 'group', direction: 'asc' }, (r, k) => r[k as keyof typeof r]);
    expect(sorted.map((r) => r.order)).toEqual(['first', 'second']);
  });
});
