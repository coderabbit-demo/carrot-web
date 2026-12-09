export interface TopNResult<T> {
  shown: T[];
  hiddenCount: number;
}

/** Splits `rows` into the first `n` (assumed already sorted) and how many were hidden. */
export function splitTopN<T>(rows: T[], n: number): TopNResult<T> {
  if (rows.length <= n) {
    return { shown: rows, hiddenCount: 0 };
  }
  return { shown: rows.slice(0, n), hiddenCount: rows.length - n };
}
