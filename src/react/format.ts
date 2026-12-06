/** Compact volume, e.g. `1.2K`, `4.56M`: big figures shortened, trailing zeros dropped. */
export function formatVolume(value: number): string {
  const units: [number, string][] = [
    [1e9, 'B'],
    [1e6, 'M'],
    [1e3, 'K'],
  ];
  for (const [size, suffix] of units) {
    if (Math.abs(value) >= size) {
      return `${Number((value / size).toFixed(2))}${suffix}`;
    }
  }
  return String(Number(value.toFixed(2)));
}

/** A signed value with a fixed number of decimals, e.g. `+0.50`. */
export function formatSigned(value: number, digits: number): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(digits)}`;
}

const PERCENT = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: 'exceptZero',
  // An exact tie (0.625) goes to the even digit, so +0.62%, not +0.63%.
  roundingMode: 'halfEven',
});

/** A signed percentage with 2 decimals, e.g. `+0.62%`; ties round to even. */
export function formatPercent(value: number): string {
  return `${value === 0 ? '+0.00' : PERCENT.format(value)}%`;
}
