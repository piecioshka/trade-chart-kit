import type { Candle, ChartType } from '../types';

export const CHART_TYPE_GROUPS: ChartType[][] = [
  ['bars', 'candles', 'hollow'],
  ['line', 'lineMarkers', 'step'],
  ['area', 'baseline'],
  ['columns'],
  ['heikinAshi'],
  ['footprint'],
];

export const CHART_TYPES: ChartType[] = CHART_TYPE_GROUPS.flat();

export const isChartType = (value: unknown): value is ChartType =>
  CHART_TYPES.some((type) => type === value);

/**
 * Heikin Ashi candles: the close is the average of the bar, the open the
 * middle of the previous Heikin Ashi body, so trends read as runs of one color.
 */
export function heikinAshi(candles: readonly Candle[]): Candle[] {
  const result: Candle[] = [];
  candles.forEach((candle, index) => {
    const previous = result[index - 1];
    const close = (candle.open + candle.high + candle.low + candle.close) / 4;
    const open = previous
      ? (previous.open + previous.close) / 2
      : (candle.open + candle.close) / 2;
    result.push({
      ...candle,
      open,
      close,
      high: Math.max(candle.high, open, close),
      low: Math.min(candle.low, open, close),
    });
  });
  return result;
}
