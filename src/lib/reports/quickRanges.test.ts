import { describe, expect, it } from 'vitest';
import { resolveQuickRange } from './quickRanges';

const NOW = new Date('2026-03-17T15:42:00.000Z');

describe('resolveQuickRange', () => {
  it('resolves "today" to local midnight through the next local midnight', () => {
    const range = resolveQuickRange('today', NOW);
    expect(new Date(range.from!).getDate()).toBe(NOW.getDate());
    expect(new Date(range.to!).getTime() - new Date(range.from!).getTime()).toBe(24 * 60 * 60 * 1000);
  });

  it('resolves "last7" to a 7-day window ending at the start of tomorrow', () => {
    const range = resolveQuickRange('last7', NOW);
    const spanDays = (new Date(range.to!).getTime() - new Date(range.from!).getTime()) / (24 * 60 * 60 * 1000);
    expect(spanDays).toBe(7);
  });

  it('resolves "last30" to a 30-day window ending at the start of tomorrow', () => {
    const range = resolveQuickRange('last30', NOW);
    const spanDays = (new Date(range.to!).getTime() - new Date(range.from!).getTime()) / (24 * 60 * 60 * 1000);
    expect(spanDays).toBe(30);
  });

  it('resolves "thisMonth" to the first of this month through the first of next month', () => {
    const range = resolveQuickRange('thisMonth', NOW);
    expect(new Date(range.from!).getMonth()).toBe(NOW.getMonth());
    expect(new Date(range.from!).getDate()).toBe(1);
    expect(new Date(range.to!).getMonth()).toBe((NOW.getMonth() + 1) % 12);
  });

  it('resolves "lastMonth" to the first of last month through the first of this month', () => {
    const range = resolveQuickRange('lastMonth', NOW);
    expect(new Date(range.to!).getMonth()).toBe(NOW.getMonth());
    expect(new Date(range.to!).getDate()).toBe(1);
    expect(new Date(range.from!).getDate()).toBe(1);
  });

  it('handles January correctly when resolving "lastMonth"', () => {
    const january = new Date('2026-01-15T00:00:00.000Z');
    const range = resolveQuickRange('lastMonth', january);
    expect(new Date(range.from!).getFullYear()).toBe(2025);
    expect(new Date(range.from!).getMonth()).toBe(11);
  });
});
