import { mixColors } from '../palette';
import { barsInRange, type LogicalRange } from '../primitives/highLow';
import type { Candle, ChartType } from '../types';

/** The line at the lowest close in view (blue) and at the highest (violet), in both themes. */
const GRADIENT_FROM = '#4a90e2';
const GRADIENT_TO = '#9b30ff';

/** The types drawn as a plain line; area and baseline have fills in colors of their own. */
const GRADIENT_TYPES: ReadonlySet<ChartType> = new Set([
  'line',
  'lineMarkers',
  'step',
]);

/** The closes at the two ends of the gradient. */
export interface GradientRange {
  low: number;
  high: number;
}

/** The closes of the bars in view, or null when the type has no gradient or no bar is in view. */
export function gradientRange(
  type: ChartType,
  candles: readonly Candle[],
  view: LogicalRange | null,
): GradientRange | null {
  if (!GRADIENT_TYPES.has(type)) return null;
  const visible = barsInRange(candles, view);
  if (visible.length === 0) return null;
  let low = Infinity;
  let high = -Infinity;
  for (const { close } of visible) {
    low = Math.min(low, close);
    high = Math.max(high, close);
  }
  return { low, high };
}

export const sameGradientRange = (
  a: GradientRange | null,
  b: GradientRange | null,
): boolean => a?.low === b?.low && a?.high === b?.high;

/** The color of the line at a close; bars out of view take the color of the nearer end. */
export function gradientColor(
  close: number,
  { low, high }: GradientRange,
): string {
  const span = high - low;
  if (!(span > 0)) return GRADIENT_TO;
  const share = Math.max(0, Math.min(1, (close - low) / span));
  return mixColors(GRADIENT_FROM, GRADIENT_TO, share);
}
