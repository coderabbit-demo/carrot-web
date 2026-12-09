import { describe, expect, it } from 'vitest';
import type { ReportFilters } from './aggregate';
import { EMPTY_REPORT_FILTERS, hasActiveFilters, toggleStatus, withRange } from './filterOps';

describe('withRange', () => {
  it('merges a partial range into the existing one', () => {
    const filters: ReportFilters = { range: { from: '2026-01-01T00:00:00.000Z', to: null }, statuses: [] };
    expect(withRange(filters, { to: '2026-02-01T00:00:00.000Z' })).toEqual({
      range: { from: '2026-01-01T00:00:00.000Z', to: '2026-02-01T00:00:00.000Z' },
      statuses: [],
    });
  });

  it('leaves statuses untouched', () => {
    const filters: ReportFilters = { range: { from: null, to: null }, statuses: ['confirmed'] };
    expect(withRange(filters, { from: '2026-01-01T00:00:00.000Z' }).statuses).toEqual(['confirmed']);
  });
});

describe('toggleStatus', () => {
  it('adds a status that is not yet selected', () => {
    const next = toggleStatus(EMPTY_REPORT_FILTERS, 'confirmed');
    expect(next.statuses).toEqual(['confirmed']);
  });

  it('removes a status that is already selected', () => {
    const filters: ReportFilters = { range: { from: null, to: null }, statuses: ['confirmed', 'cancelled'] };
    expect(toggleStatus(filters, 'confirmed').statuses).toEqual(['cancelled']);
  });

  it('leaves the range untouched', () => {
    const filters: ReportFilters = { range: { from: '2026-01-01T00:00:00.000Z', to: null }, statuses: [] };
    expect(toggleStatus(filters, 'confirmed').range).toEqual(filters.range);
  });
});

describe('hasActiveFilters', () => {
  it('is false for the empty filters', () => {
    expect(hasActiveFilters(EMPTY_REPORT_FILTERS)).toBe(false);
  });

  it('is true when a date bound is set', () => {
    expect(hasActiveFilters({ range: { from: '2026-01-01T00:00:00.000Z', to: null }, statuses: [] })).toBe(true);
    expect(hasActiveFilters({ range: { from: null, to: '2026-01-01T00:00:00.000Z' }, statuses: [] })).toBe(true);
  });

  it('is true when a status is selected', () => {
    expect(hasActiveFilters({ range: { from: null, to: null }, statuses: ['confirmed'] })).toBe(true);
  });
});
