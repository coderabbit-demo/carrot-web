import type { OrderStatus } from '../../lib/api/types';
import type { ReportFilters as ReportFiltersValue } from '../../lib/reports/aggregate';
import { dateInputToIso, isoToDateInput } from '../../lib/reports/dateInput';
import { EMPTY_REPORT_FILTERS, hasActiveFilters, toggleStatus, withRange } from '../../lib/reports/filterOps';
import { QUICK_RANGE_OPTIONS, resolveQuickRange } from '../../lib/reports/quickRanges';
import type { QuickRangeKey } from '../../lib/reports/quickRanges';

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'payment_pending', label: 'Confirming payment' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'payment_failed', label: 'Payment failed' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'review_required', label: 'Under review' },
];

interface Props {
  value: ReportFiltersValue;
  onChange: (next: ReportFiltersValue) => void;
}

export function ReportFilters({ value, onChange }: Props) {
  return (
    <div className="report-filters">
      <fieldset>
        <legend>Date range</legend>
        <label>
          Quick range
          <select
            value=""
            onChange={(e) => {
              if (!e.target.value) return;
              onChange({ ...value, range: resolveQuickRange(e.target.value as QuickRangeKey) });
              e.target.value = '';
            }}
          >
            <option value="" disabled>
              Choose…
            </option>
            {QUICK_RANGE_OPTIONS.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          From
          <input
            type="date"
            value={isoToDateInput(value.range.from)}
            onChange={(e) => onChange(withRange(value, { from: dateInputToIso(e.target.value) }))}
          />
        </label>
        <label>
          To
          <input
            type="date"
            value={isoToDateInput(value.range.to)}
            onChange={(e) => onChange(withRange(value, { to: dateInputToIso(e.target.value) }))}
          />
        </label>
      </fieldset>
      <fieldset>
        <legend>Status</legend>
        {STATUS_OPTIONS.map((option) => (
          <label key={option.value} className="checkbox">
            <input
              type="checkbox"
              checked={value.statuses.includes(option.value)}
              onChange={() => onChange(toggleStatus(value, option.value))}
            />
            {option.label}
          </label>
        ))}
      </fieldset>
      {hasActiveFilters(value) && (
        <button type="button" className="btn btn-secondary" onClick={() => onChange(EMPTY_REPORT_FILTERS)}>
          Clear filters
        </button>
      )}
    </div>
  );
}
