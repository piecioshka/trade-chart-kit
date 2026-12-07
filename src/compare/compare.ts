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
export function alignCompare(
  candles: readonly Candle[],
  times: readonly number[],
): Point[] {
  const points: Point[] = [];
  let next = 0;
  let close: number | undefined;
  times.forEach((time, index) => {
    const end = times[index + 1] ?? Number.POSITIVE_INFINITY;
    for (let candle = candles[next]; candle && candle.time < end;) {
      close = candle.close;
      next += 1;
      candle = candles[next];
    }
    if (close !== undefined) points.push({ time, value: close });
  });
  return points;
}

/**
 * The line's newest point after a tick of the main instrument's open bar: the
 * newest close on the last bar. Null when the line has no point on that bar
 * (or nothing to show), which needs the full `alignCompare` pass.
 */
export function tickPoint(
  points: readonly Point[],
  candles: readonly Candle[],
  lastTime: number,
): Point | null {
  const close = candles.at(-1)?.close;
  return close !== undefined && points.at(-1)?.time === lastTime
    ? { time: lastTime, value: close }
    : null;
}

/** The newest point at or before `time`; undefined before the first one. */
export function pointAtOrBefore(
  points: readonly Point[],
  time: number,
): Point | undefined {
  let low = 0;
  let high = points.length - 1;
  let found: Point | undefined;
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    const point = points[middle];
    if (!point) break;
    if (point.time <= time) {
      found = point;
      low = middle + 1;
    } else high = middle - 1;
  }
  return found;
}

/** The first point at or after `time`; undefined past the last one. */
export function pointAtOrAfter(
  points: readonly Point[],
  time: number,
): Point | undefined {
  let low = 0;
  let high = points.length - 1;
  let found: Point | undefined;
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    const point = points[middle];
    if (!point) break;
    if (point.time >= time) {
      found = point;
      high = middle - 1;
    } else low = middle + 1;
  }
  return found;
}

/**
 * How the chart shows a compared line in percent: from its first bar in view
 * (or its own first one, when it starts later) to the bar at `time`, the
 * newest one without a time. Null where the line has no point yet.
 */
export function changeInView(
  points: readonly Point[],
  firstVisibleTime: number | undefined,
  time: number | null,
): number | null {
  const base =
    firstVisibleTime === undefined
      ? points[0]
      : pointAtOrAfter(points, firstVisibleTime);
  const at = time === null ? points.at(-1) : pointAtOrBefore(points, time);
  if (!base || !at || base.value === 0 || at.time < base.time) return null;
  return (at.value / base.value - 1) * 100;
}

/** The index of the first point that differs, or the length of `shown` when none does. */
function firstDifference(
  shown: readonly Point[],
  next: readonly Point[],
): number {
  let first = 0;
  while (first < shown.length) {
    const before = shown[first];
    const now = next[first];
    if (before?.time !== now?.time || before?.value !== now?.value) break;
    first += 1;
  }
  return first;
}

/**
 * Where the new points differ from what the series already shows: the index
 * to update from when only the newest point changed or points were appended
 * (what `series.update` allows), -1 when nothing changed, null when the
 * series must be set again.
 */
export function updateFrom(
  shown: readonly Point[],
  next: readonly Point[],
): number | null {
  if (next.length < shown.length) return null;
  // A first load is one `setData`, not a call per point.
  if (shown.length === 0) return next.length === 0 ? -1 : null;
  const first = firstDifference(shown, next);
  if (first === shown.length && next.length === shown.length) return -1;
  if (first < shown.length - 1) return null;
  // `update` takes the newest time or a newer one, never an older one.
  const newest = shown[shown.length - 1];
  const changed = next[first];
  return newest && changed && changed.time < newest.time ? null : first;
}
