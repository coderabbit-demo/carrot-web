import { describe, expect, it } from 'vitest';
import { csvCell, dailyTotalsToCsv, productTotalsToCsv, statusTotalsToCsv, toCsv, weeklyTotalsToCsv } from './csv';

describe('csvCell', () => {
  it('leaves plain text untouched', () => {
    expect(csvCell('Classic Carrots')).toBe('Classic Carrots');
  });

  it('leaves numbers untouched', () => {
    expect(csvCell(42)).toBe('42');
    expect(csvCell(12.5)).toBe('12.5');
  });

  it('quotes a cell containing a comma', () => {
    expect(csvCell('Carrots, Purple')).toBe('"Carrots, Purple"');
  });

  it('quotes and escapes a cell containing a double quote', () => {
    expect(csvCell('6" stem')).toBe('"6"" stem"');
  });

  it('quotes a cell containing a newline', () => {
    expect(csvCell('line one\nline two')).toBe('"line one\nline two"');
  });
});

describe('toCsv', () => {
  it('joins headers and rows with CRLF', () => {
    const csv = toCsv(
      ['A', 'B'],
      [
        [1, 2],
        [3, 4],
      ],
    );
    expect(csv).toBe('A,B\r\n1,2\r\n3,4');
  });

  it('produces an empty-body CSV when there are no rows', () => {
    expect(toCsv(['A', 'B'], [])).toBe('A,B');
  });
});

describe('productTotalsToCsv', () => {
  it('renders revenue in major units', () => {
    const csv = productTotalsToCsv([
      {
        productId: 'prod-1',
        sku: 'CRT-001',
        name: 'Classic Carrots',
        orderCount: 3,
        quantityKg: 20,
        revenue: { amount_minor: 4500, currency: 'USD' },
      },
    ]);
    expect(csv).toBe('SKU,Product,Orders,Quantity (kg),Revenue\r\nCRT-001,Classic Carrots,3,20,45');
  });
});

describe('dailyTotalsToCsv', () => {
  it('renders one row per day', () => {
    const csv = dailyTotalsToCsv([
      { date: '2026-01-01', orderCount: 2, revenue: { amount_minor: 1000, currency: 'USD' } },
    ]);
    expect(csv).toBe('Date,Orders,Revenue\r\n2026-01-01,2,10');
  });
});

describe('weeklyTotalsToCsv', () => {
  it('renders one row per week', () => {
    const csv = weeklyTotalsToCsv([
      { weekStart: '2026-01-26', orderCount: 4, revenue: { amount_minor: 3000, currency: 'USD' } },
    ]);
    expect(csv).toBe('Week of,Orders,Revenue\r\n2026-01-26,4,30');
  });
});

describe('statusTotalsToCsv', () => {
  it('renders one row per status', () => {
    const csv = statusTotalsToCsv([
      { status: 'confirmed', orderCount: 5, revenue: { amount_minor: 2000, currency: 'USD' } },
    ]);
    expect(csv).toBe('Status,Orders,Revenue\r\nconfirmed,5,20');
  });
});
