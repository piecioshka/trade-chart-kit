import type { HistogramData, ISeriesApi, LineData, MouseEventParams, SeriesType, Time, WhitespaceData } from 'lightweight-charts';
import { type ClosedBars } from '../math/chartControllerMath';
import type { Candle } from '../types';
import type { ChartIndicator, IndicatorOutput, TailValue } from './types';
/** How close to an indicator line a double-click must land, in pixels. */
export declare const DOUBLE_CLICK_PX = 6;
/** The newest point of an output, or null for no value there. */
export type LivePoint = {
    time: number;
    value: number;
    color?: string;
} | null;
/** The live bar's computer of an indicator, built on one set of closed bars. */
export interface LiveTail {
    bars: ClosedBars;
    /** Null for an indicator without a tail: every tick computes it in full. */
    compute: ((live: Candle) => TailValue[]) | null;
}
/** The tail kept while the closed bars stay the same, else one built on the new ones. */
export declare function liveTail(indicator: ChartIndicator, candles: readonly Candle[], previous: LiveTail | undefined): LiveTail;
/** The last point of each output. */
export declare function lastPoints(outputs: readonly IndicatorOutput[]): LivePoint[];
/**
 * The live bar's point of each output: from the tail, or the last points of a full compute
 * for an indicator without one.
 */
export declare function livePoints(tail: LiveTail, live: Candle, computeAll: () => IndicatorOutput[]): LivePoint[];
type LiveSeriesPoint = LineData<Time> | HistogramData<Time> | WhitespaceData<Time>;
/**
 * What `series.update` takes for a live point: a histogram bar keeps its tinted color, and a
 * line that breaks gets whitespace on the live bar when it has no value there (clearing what an
 * earlier tick of the bar put there). Null leaves the series as it is.
 */
export declare function liveSeriesPoint(point: LivePoint, type: SeriesType, liveTime: number, tint: (color: string) => string, gaps: boolean): LiveSeriesPoint | null;
/** The values whose point is on the newest bar. */
export declare function latestValues(points: readonly LivePoint[], lastTime: number | undefined): number[];
/** The values of the series at the crosshair, the ones without a value there left out. */
export declare function seriesValues(series: readonly ISeriesApi<SeriesType>[], param: MouseEventParams): number[];
/**
 * Whether a series runs within `DOUBLE_CLICK_PX` of the crosshair point at its bar. The value
 * at the bar decides, not the hovered series, so this works where a line runs over candles.
 * The point is in the pixels of the pane it is over, from that pane's top-left corner, and a
 * series measures from the top of its own pane, so only series in the pane of the point count.
 */
export declare function seriesNear(series: ISeriesApi<SeriesType>, param: MouseEventParams): boolean;
export {};
