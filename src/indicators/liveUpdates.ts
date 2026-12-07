import type {
  HistogramData,
  ISeriesApi,
  LineData,
  MouseEventParams,
  SeriesType,
  Time,
  WhitespaceData,
} from 'lightweight-charts';
import {
  closedBarsOf,
  sameClosedBars,
  type ClosedBars,
} from '../math/chartControllerMath';
import { toTime } from '../time/time';
import type { Candle } from '../types';
import type { ChartIndicator, IndicatorOutput, TailValue } from './types';

/** How close to an indicator line a double-click must land, in pixels. */
export const DOUBLE_CLICK_PX = 6;

/** The newest point of an output, or null for no value there. */
export type LivePoint = { time: number; value: number; color?: string } | null;

/** The live bar's computer of an indicator, built on one set of closed bars. */
export interface LiveTail {
  bars: ClosedBars;
  /** Null for an indicator without a tail: every tick computes it in full. */
  compute: ((live: Candle) => TailValue[]) | null;
}

/** The tail kept while the closed bars stay the same, else one built on the new ones. */
export function liveTail(
  indicator: ChartIndicator,
  candles: readonly Candle[],
  previous: LiveTail | undefined,
): LiveTail {
  const bars = closedBarsOf(candles);
  if (previous && sameClosedBars(previous.bars, bars)) return previous;
  return {
    bars,
    compute: indicator.tail ? indicator.tail(candles.slice(0, -1)) : null,
  };
}

/** The last point of each output. */
export function lastPoints(outputs: readonly IndicatorOutput[]): LivePoint[] {
  return outputs.map((output) => output.points.at(-1) ?? null);
}

/**
 * The live bar's point of each output: from the tail, or the last points of a full compute
 * for an indicator without one.
 */
export function livePoints(
  tail: LiveTail,
  live: Candle,
  computeAll: () => IndicatorOutput[],
): LivePoint[] {
  if (!tail.compute) return lastPoints(computeAll());
  return tail
    .compute(live)
    .map((value) => (value === null ? null : { ...value, time: live.time }));
}

type LiveSeriesPoint =
  LineData<Time> | HistogramData<Time> | WhitespaceData<Time>;

/**
 * What `series.update` takes for a live point: a histogram bar keeps its tinted color, and a
 * line that breaks gets whitespace on the live bar when it has no value there (clearing what an
 * earlier tick of the bar put there). Null leaves the series as it is.
 */
export function liveSeriesPoint(
  point: LivePoint,
  type: SeriesType,
  liveTime: number,
  tint: (color: string) => string,
  gaps: boolean,
): LiveSeriesPoint | null {
  if (!point) return gaps ? { time: toTime(liveTime) } : null;
  const time = toTime(point.time);
  if (type !== 'Histogram') return { time, value: point.value };
  return {
    time,
    value: point.value,
    color: point.color ? tint(point.color) : undefined,
  };
}

/** The values whose point is on the newest bar. */
export function latestValues(
  points: readonly LivePoint[],
  lastTime: number | undefined,
): number[] {
  return points.flatMap((point) =>
    point && point.time === lastTime ? [point.value] : [],
  );
}

/** The value of a series at the crosshair, if it has one there. */
function valueAt(
  series: ISeriesApi<SeriesType>,
  param: MouseEventParams,
): number | null {
  const data = param.seriesData.get(series);
  return data && 'value' in data && typeof data.value === 'number'
    ? data.value
    : null;
}

/** The values of the series at the crosshair, the ones without a value there left out. */
export function seriesValues(
  series: readonly ISeriesApi<SeriesType>[],
  param: MouseEventParams,
): number[] {
  return series.flatMap((item) => valueAt(item, param) ?? []);
}

/**
 * Whether a series runs within `DOUBLE_CLICK_PX` of the crosshair point at its bar. The value
 * at the bar decides, not the hovered series, so this works where a line runs over candles.
 * The point is in the pixels of the pane it is over, from that pane's top-left corner, and a
 * series measures from the top of its own pane, so only series in the pane of the point count.
 */
export function seriesNear(
  series: ISeriesApi<SeriesType>,
  param: MouseEventParams,
): boolean {
  const { point } = param;
  if (!point || series.getPane().paneIndex() !== (param.paneIndex ?? 0))
    return false;
  const value = valueAt(series, param);
  const y = value === null ? null : series.priceToCoordinate(value);
  return y !== null && Math.abs(y - point.y) <= DOUBLE_CLICK_PX;
}
