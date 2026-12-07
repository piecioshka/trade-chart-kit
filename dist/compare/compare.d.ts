import type { Candle } from '../types';
/** A close of a compared instrument at a bar time. */
export interface Point {
    time: number;
    value: number;
}
/**
 * The closes of a compared instrument on the main instrument's bars: one point
 * per entry of `times` (the main bars, oldest first), never at another time,
 * or the chart's time scale would grow bars the candles lack.
 *
 * A bar takes the newest close that was made before the next bar opens (the
 * last bar takes the newest one), so an instrument whose market is closed
 * carries its last close and a shorter interval shows where it ended. A bar
 * that ends before the instrument's first candle has no point.
 */
export declare function alignCompare(candles: readonly Candle[], times: readonly number[]): Point[];
/**
 * The line's newest point after a tick of the main instrument's open bar: the
 * newest close on the last bar. Null when the line has no point on that bar
 * (or nothing to show), which needs the full `alignCompare` pass.
 */
export declare function tickPoint(points: readonly Point[], candles: readonly Candle[], lastTime: number): Point | null;
/** The newest point at or before `time`; undefined before the first one. */
export declare function pointAtOrBefore(points: readonly Point[], time: number): Point | undefined;
/** The first point at or after `time`; undefined past the last one. */
export declare function pointAtOrAfter(points: readonly Point[], time: number): Point | undefined;
/**
 * How the chart shows a compared line in percent: from its first bar in view
 * (or its own first one, when it starts later) to the bar at `time`, the
 * newest one without a time. Null where the line has no point yet.
 */
export declare function changeInView(points: readonly Point[], firstVisibleTime: number | undefined, time: number | null): number | null;
/**
 * Where the new points differ from what the series already shows: the index
 * to update from when only the newest point changed or points were appended
 * (what `series.update` allows), -1 when nothing changed, null when the
 * series must be set again.
 */
export declare function updateFrom(shown: readonly Point[], next: readonly Point[]): number | null;
