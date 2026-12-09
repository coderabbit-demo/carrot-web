/** Formats `part` as a percentage of `total`, rounded to the nearest whole percent; `—` when `total` is 0. */
export function formatPercentOf(part: number, total: number): string {
  if (total === 0) return '—';
  return `${Math.round((part / total) * 100)}%`;
}
