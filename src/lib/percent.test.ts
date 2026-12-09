import { describe, expect, it } from 'vitest';
import { formatPercentOf } from './percent';

describe('formatPercentOf', () => {
  it('formats a simple fraction', () => {
    expect(formatPercentOf(1, 4)).toBe('25%');
  });

  it('rounds to the nearest whole percent', () => {
    expect(formatPercentOf(1, 3)).toBe('33%');
    expect(formatPercentOf(2, 3)).toBe('67%');
  });

  it('returns 100% when part equals total', () => {
    expect(formatPercentOf(5, 5)).toBe('100%');
  });

  it('returns 0% when part is 0 and total is nonzero', () => {
    expect(formatPercentOf(0, 5)).toBe('0%');
  });

  it('returns an em dash rather than dividing by zero', () => {
    expect(formatPercentOf(0, 0)).toBe('—');
    expect(formatPercentOf(5, 0)).toBe('—');
  });
});
