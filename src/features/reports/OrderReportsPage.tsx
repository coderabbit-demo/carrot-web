import { useMemo, useState } from 'react';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ErrorBanner } from '../../components/ErrorBanner';
import { Spinner } from '../../components/Spinner';
import { listOrders } from '../../lib/api/endpoints';
import { buildOrderReport } from '../../lib/reports/aggregate';
import type { ReportFilters as ReportFiltersValue } from '../../lib/reports/aggregate';
import { comparePeriods, previousPeriod } from '../../lib/reports/comparePeriods';
import { dailyTotalsToCsv, downloadCsv, productTotalsToCsv, weeklyTotalsToCsv } from '../../lib/reports/csv';
import { EMPTY_REPORT_FILTERS } from '../../lib/reports/filterOps';
import { useAsync } from '../../lib/useAsync';
import { ProductTotalsTable } from './ProductTotalsTable';
import { ReportFilters } from './ReportFilters';
import { ReportSummaryCards } from './ReportSummaryCards';
import { RevenueByDayChart } from './RevenueByDayChart';
import { SavedViews } from './SavedViews';
import { StatusTotalsTable } from './StatusTotalsTable';
import { WeeklyTotalsTable } from './WeeklyTotalsTable';

function todayStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

export function OrderReportsPage() {
  const [filters, setFilters] = useState<ReportFiltersValue>(EMPTY_REPORT_FILTERS);
  const orders = useAsync(() => listOrders(200), []);

  const summary = useMemo(() => {
    if (!orders.data) return null;
    return buildOrderReport(orders.data, filters);
  }, [orders.data, filters]);

  const comparison = useMemo(() => {
    if (!orders.data || !summary) return undefined;
    const previousRange = previousPeriod(filters.range);
    if (!previousRange) return undefined;
    const previousSummary = buildOrderReport(orders.data, { range: previousRange, statuses: filters.statuses });
    return comparePeriods(summary, previousSummary);
  }, [orders.data, summary, filters]);

  return (
    <section>
      <h1>Order reports</h1>
      <p className="muted">
        Summaries are computed from the most recent 200 orders loaded in your browser; they are not a replacement
        for the invoices on the Invoices page.
      </p>

      {orders.error && !orders.data && <ErrorBanner error={orders.error} onRetry={orders.reload} />}
      {orders.loading && !orders.data && <Spinner label="Loading orders…" />}

      {orders.data && orders.data.length === 0 && (
        <EmptyState title="No orders yet">Reports will appear once the first order is placed.</EmptyState>
      )}

      {orders.data && orders.data.length > 0 && (
        <>
          <ReportFilters value={filters} onChange={setFilters} />
          <SavedViews filters={filters} onApply={setFilters} />

          {summary && (
            <>
              <ReportSummaryCards summary={summary} comparison={comparison} />
              <RevenueByDayChart rows={summary.byDay} />

              <div className="section-header">
                <h2>Revenue by product</h2>
                <Button
                  variant="secondary"
                  disabled={summary.byProduct.length === 0}
                  onClick={() => downloadCsv(`order-report-products-${todayStamp()}.csv`, productTotalsToCsv(summary.byProduct))}
                >
                  Export CSV
                </Button>
              </div>
              <ProductTotalsTable rows={summary.byProduct} />

              <div className="section-header">
                <h2>Revenue by day</h2>
                <Button
                  variant="secondary"
                  disabled={summary.byDay.length === 0}
                  onClick={() => downloadCsv(`order-report-daily-${todayStamp()}.csv`, dailyTotalsToCsv(summary.byDay))}
                >
                  Export CSV
                </Button>
              </div>

              <div className="section-header">
                <h2>Revenue by week</h2>
                <Button
                  variant="secondary"
                  disabled={summary.byWeek.length === 0}
                  onClick={() => downloadCsv(`order-report-weekly-${todayStamp()}.csv`, weeklyTotalsToCsv(summary.byWeek))}
                >
                  Export CSV
                </Button>
              </div>
              <WeeklyTotalsTable rows={summary.byWeek} />

              <h2>Orders by status</h2>
              <StatusTotalsTable rows={summary.byStatus} totalOrderCount={summary.orderCount} />
            </>
          )}
        </>
      )}
    </section>
  );
}
