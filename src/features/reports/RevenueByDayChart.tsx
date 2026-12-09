import type { DailyTotal } from '../../lib/reports/aggregate';

const WIDTH = 640;
const HEIGHT = 160;
const PADDING = 24;
const BAR_GAP = 4;

/** A minimal inline-SVG bar chart; no charting library is pulled in for one view. */
export function RevenueByDayChart({ rows }: { rows: DailyTotal[] }) {
  if (rows.length === 0) {
    return null;
  }

  const max = Math.max(...rows.map((r) => r.revenue.amount_minor), 1);
  const plotWidth = WIDTH - PADDING * 2;
  const plotHeight = HEIGHT - PADDING * 2;
  const barWidth = Math.max((plotWidth - BAR_GAP * (rows.length - 1)) / rows.length, 1);

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label="Revenue by day"
      className="revenue-chart"
    >
      <line x1={PADDING} y1={HEIGHT - PADDING} x2={WIDTH - PADDING} y2={HEIGHT - PADDING} className="axis" />
      {rows.map((row, i) => {
        const barHeight = (row.revenue.amount_minor / max) * plotHeight;
        const x = PADDING + i * (barWidth + BAR_GAP);
        const y = HEIGHT - PADDING - barHeight;
        return (
          <g key={row.date}>
            <rect x={x} y={y} width={barWidth} height={barHeight} className="revenue-bar">
              <title>
                {row.date}: {row.orderCount} orders
              </title>
            </rect>
          </g>
        );
      })}
    </svg>
  );
}
