import { Money } from '../../components/Money';
import { StatusBadge } from '../../components/StatusBadge';
import { formatPercentOf } from '../../lib/percent';
import type { StatusTotal } from '../../lib/reports/aggregate';

interface Props {
  rows: StatusTotal[];
  /** Total order count across all statuses, used to compute each row's share. */
  totalOrderCount: number;
}

export function StatusTotalsTable({ rows, totalOrderCount }: Props) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Status</th>
            <th className="num">Orders</th>
            <th className="num">Share</th>
            <th className="num">Revenue</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.status}>
              <td>
                <StatusBadge status={row.status} />
              </td>
              <td className="num">{row.orderCount}</td>
              <td className="num">{formatPercentOf(row.orderCount, totalOrderCount)}</td>
              <td className="num">
                <Money value={row.revenue} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
