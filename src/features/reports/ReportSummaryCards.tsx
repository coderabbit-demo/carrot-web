import { Money } from '../../components/Money';
import type { OrderReportSummary } from '../../lib/reports/aggregate';
import type { PeriodComparison } from '../../lib/reports/comparePeriods';
import { TrendBadge } from './TrendBadge';

interface Props {
  summary: OrderReportSummary;
  /** Omitted when the current filters don't describe a bounded range with a comparable prior period. */
  comparison?: PeriodComparison;
}

export function ReportSummaryCards({ summary, comparison }: Props) {
  return (
    <div className="summary-cards">
      <div className="summary-card">
        <span className="summary-label">Orders</span>
        <span className="summary-value">{summary.orderCount}</span>
        {comparison && <TrendBadge changePct={comparison.orderCountChangePct} />}
      </div>
      <div className="summary-card">
        <span className="summary-label">Revenue</span>
        <span className="summary-value">
          <Money value={summary.revenue} />
        </span>
        {comparison && <TrendBadge changePct={comparison.revenueChangePct} />}
      </div>
      <div className="summary-card">
        <span className="summary-label">Average order value</span>
        <span className="summary-value">
          <Money value={summary.averageOrderValue} />
        </span>
        {comparison && <TrendBadge changePct={comparison.averageOrderValueChangePct} />}
      </div>
    </div>
  );
}
