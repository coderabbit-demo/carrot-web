import type { DailyTotal, ProductTotal, StatusTotal, WeeklyTotal } from './aggregate';

/** Quotes a cell per RFC 4180 whenever it contains a comma, quote, or newline. */
export function csvCell(value: string | number): string {
  const text = String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function toCsv(headers: string[], rows: (string | number)[][]): string {
  const lines = [headers, ...rows].map((row) => row.map(csvCell).join(','));
  return lines.join('\r\n');
}

function minor(value: { amount_minor: number }): number {
  return value.amount_minor / 100;
}

export function productTotalsToCsv(rows: ProductTotal[]): string {
  return toCsv(
    ['SKU', 'Product', 'Orders', 'Quantity (kg)', 'Revenue'],
    rows.map((r) => [r.sku, r.name, r.orderCount, r.quantityKg, minor(r.revenue)]),
  );
}

export function dailyTotalsToCsv(rows: DailyTotal[]): string {
  return toCsv(
    ['Date', 'Orders', 'Revenue'],
    rows.map((r) => [r.date, r.orderCount, minor(r.revenue)]),
  );
}

export function weeklyTotalsToCsv(rows: WeeklyTotal[]): string {
  return toCsv(
    ['Week of', 'Orders', 'Revenue'],
    rows.map((r) => [r.weekStart, r.orderCount, minor(r.revenue)]),
  );
}

export function statusTotalsToCsv(rows: StatusTotal[]): string {
  return toCsv(
    ['Status', 'Orders', 'Revenue'],
    rows.map((r) => [r.status, r.orderCount, minor(r.revenue)]),
  );
}

/** Triggers a browser download of `content` as a file named `filename`. */
export function downloadCsv(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
  } finally {
    URL.revokeObjectURL(url);
  }
}
