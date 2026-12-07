/** Compact volume, e.g. `1.20K`, `4.56M`. Same format as the legend. */
export function formatVolume(value: number): string {
  const units: [number, string][] = [
    [1e9, 'B'],
    [1e6, 'M'],
    [1e3, 'K'],
  ];
  for (const [size, suffix] of units) {
    if (Math.abs(value) >= size) return `${(value / size).toFixed(2)}${suffix}`;
  }
  return value.toFixed(2);
}

/** A signed percentage with 2 decimals, e.g. `+0.63%`. Same format as the legend. */
export function formatPercent(value: number): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
}

/**
 * A traded size kept short for narrow columns: 3, 0.25, 0.003, 43, 1.5K, 2.1M.
 * Tiny crypto sizes keep their first digits instead of rounding to 0.00.
 */
export function formatSize(value: number, tight = false): string {
  const size = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  const short = (number: number, suffix: string) =>
    `${sign}${Number(number.toFixed(number < 10 ? 1 : 0))}${suffix}`;
  if (size >= 1e6) return short(size / 1e6, 'M');
  if (size >= 1e3) return short(size / 1e3, 'K');
  if (size >= 10) return `${sign}${Math.round(size)}`;
  if (size >= 1) return `${sign}${Number(size.toFixed(tight ? 1 : 2))}`;
  // Tight cells keep two significant digits: 0.28, 0.0014.
  return `${sign}${Number(tight ? size.toPrecision(2) : size.toFixed(4))}`;
}
