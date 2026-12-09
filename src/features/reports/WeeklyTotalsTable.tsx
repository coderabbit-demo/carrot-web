import { EmptyState } from '../../components/EmptyState';
import { Money } from '../../components/Money';
import type { WeeklyTotal } from '../../lib/reports/aggregate';

export function WeeklyTotalsTable({ rows }: { rows: WeeklyTotal[] }) {
  if (rows.length === 0) {
    return <EmptyState title="No orders in this range">Widen the date range to see a weekly breakdown.</EmptyState>;
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Week of</th>
            <th className="num">Orders</th>
            <th className="num">Revenue</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.weekStart}>
              <td>{row.weekStart}</td>
              <td className="num">{row.orderCount}</td>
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
