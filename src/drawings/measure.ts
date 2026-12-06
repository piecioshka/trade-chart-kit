import type { DrawingPoint } from './model';

export interface MeasureStats {
  change: number;
  percent: number;
  bars: number;
  seconds: number;
}

/** What a measurement from `a` to `b` shows; `bars` is counted by the caller. */
export function measureStats(
  a: DrawingPoint,
  b: DrawingPoint,
  bars: number,
): MeasureStats {
  const change = b.price - a.price;
  return {
    change,
    percent: a.price === 0 ? 0 : (change / Math.abs(a.price)) * 100,
    bars,
    seconds: b.time - a.time,
  };
}

/** The two largest units of a span: `45m`, `5h`, `1d 2h`. */
export function formatDuration(seconds: number): string {
  const minutes = Math.floor(Math.abs(seconds) / 60);
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  if (days > 0) return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
  if (hours > 0) {
    const rest = minutes % 60;
    return rest > 0 ? `${hours}h ${rest}m` : `${hours}h`;
  }
  return `${minutes}m`;
}

/** The two lines of a measurement's label; `barsLabel` has `{count}` for the bars. */
export function measureLines(
  stats: MeasureStats,
  formatPrice: (price: number) => string,
  barsLabel: string,
): [string, string] {
  const sign = stats.change >= 0 ? '+' : '-';
  const change = formatPrice(Math.abs(stats.change));
  const percent = Math.abs(stats.percent).toFixed(2);
  const bars = barsLabel.replace('{count}', String(Math.abs(stats.bars)));
  return [
    `${sign}${change} (${sign}${percent}%)`,
    `${bars}, ${formatDuration(stats.seconds)}`,
  ];
}
