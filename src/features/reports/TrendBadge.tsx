export function TrendBadge({ changePct }: { changePct: number | null }) {
  if (changePct === null) {
    return <span className="trend trend-neutral">—</span>;
  }

  const rounded = Math.round(changePct * 10) / 10;
  const isFlat = rounded === 0;
  const isUp = rounded > 0;

  const className = isFlat ? 'trend trend-neutral' : isUp ? 'trend trend-up' : 'trend trend-down';
  const arrow = isFlat ? '→' : isUp ? '▲' : '▼';
  const sign = isUp ? '+' : '';

  return (
    <span className={className}>
      {arrow} {sign}
      {rounded}%
    </span>
  );
}
