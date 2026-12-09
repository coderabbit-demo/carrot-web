import { useState } from 'react';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { Money } from '../../components/Money';
import type { ProductTotal } from '../../lib/reports/aggregate';
import { formatKg } from '../../lib/format';
import { nextSortState, sortRows } from '../../lib/sort';
import type { SortState } from '../../lib/sort';
import { splitTopN } from '../../lib/topN';

const INITIAL_LIMIT = 10;

type SortKey = 'sku' | 'name' | 'orderCount' | 'quantityKg' | 'revenue';

const COLUMNS: { key: SortKey; label: string; numeric?: boolean }[] = [
  { key: 'sku', label: 'SKU' },
  { key: 'name', label: 'Product' },
  { key: 'orderCount', label: 'Orders', numeric: true },
  { key: 'quantityKg', label: 'Quantity', numeric: true },
  { key: 'revenue', label: 'Revenue', numeric: true },
];

function sortValue(row: ProductTotal, key: SortKey): string | number {
  if (key === 'revenue') return row.revenue.amount_minor;
  return row[key];
}

export function ProductTotalsTable({ rows }: { rows: ProductTotal[] }) {
  const [sort, setSort] = useState<SortState<SortKey> | null>({ key: 'revenue', direction: 'desc' });
  const [showAll, setShowAll] = useState(false);

  if (rows.length === 0) {
    return <EmptyState title="No orders in this range">Widen the date range or clear the status filter.</EmptyState>;
  }

  const sorted = sortRows(rows, sort, sortValue);
  const { shown, hiddenCount } = showAll ? { shown: sorted, hiddenCount: 0 } : splitTopN(sorted, INITIAL_LIMIT);

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {COLUMNS.map((column) => {
              const active = sort?.key === column.key;
              const indicator = active ? (sort!.direction === 'asc' ? ' ▲' : ' ▼') : '';
              return (
                <th key={column.key} className={column.numeric ? 'num' : undefined}>
                  <button
                    type="button"
                    className="sort-header"
                    aria-sort={active ? (sort!.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
                    onClick={() => setSort((current) => nextSortState(current, column.key))}
                  >
                    {column.label}
                    {indicator}
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {shown.map((row) => (
            <tr key={row.productId}>
              <td>{row.sku}</td>
              <td>{row.name}</td>
              <td className="num">{row.orderCount}</td>
              <td className="num">{formatKg(row.quantityKg)}</td>
              <td className="num">
                <Money value={row.revenue} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {hiddenCount > 0 && (
        <div className="table-footer">
          <Button variant="secondary" onClick={() => setShowAll(true)}>
            Show {hiddenCount} more
          </Button>
        </div>
      )}
      {showAll && rows.length > INITIAL_LIMIT && (
        <div className="table-footer">
          <Button variant="secondary" onClick={() => setShowAll(false)}>
            Show top {INITIAL_LIMIT}
          </Button>
        </div>
      )}
    </div>
  );
}
