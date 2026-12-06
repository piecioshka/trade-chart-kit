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

/** A signed value with a fixed number of decimals, e.g. `+0.50`. */
export function formatSigned(value: number, digits: number): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(digits)}`;
}

/** A signed percentage with 2 decimals, e.g. `+0.63%`. Same format as the legend. */
export function formatPercent(value: number): string {
  return `${formatSigned(value, 2)}%`;
}
