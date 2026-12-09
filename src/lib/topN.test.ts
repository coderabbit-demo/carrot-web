import { describe, expect, it } from 'vitest';
import { splitTopN } from './topN';

describe('splitTopN', () => {
  it('returns everything, with no hidden count, when rows fit within n', () => {
    expect(splitTopN([1, 2, 3], 5)).toEqual({ shown: [1, 2, 3], hiddenCount: 0 });
  });

  it('returns exactly everything when rows equal n', () => {
    expect(splitTopN([1, 2, 3], 3)).toEqual({ shown: [1, 2, 3], hiddenCount: 0 });
  });

  it('truncates to the first n and reports how many were hidden', () => {
    expect(splitTopN([1, 2, 3, 4, 5], 2)).toEqual({ shown: [1, 2], hiddenCount: 3 });
  });

  it('handles an empty list', () => {
    expect(splitTopN([], 10)).toEqual({ shown: [], hiddenCount: 0 });
  });
});
