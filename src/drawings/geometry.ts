import { barsAfter, timeAfter } from '../time/barTime';
import { FIB_EXTENSION_LEVELS, FIB_LEVELS } from './model';

export interface Px {
  x: number;
  y: number;
}

/**
 * Fractional bar index of `time` in `times` (ascending bar opens). Times between bars
 * interpolate, so a drawing made on one timeframe lands in the right place on another;
 * times outside the data extrapolate by the bar length.
 */
export function timeToLogical(
  times: readonly number[],
  time: number,
  barSeconds: number,
  skipWeekends = false,
): number | null {
  const first = times[0];
  const last = times.at(-1);
  if (first === undefined || last === undefined) return null;
  if (time <= first) return barsAfter(first, time, barSeconds, skipWeekends);
  if (time >= last)
    return times.length - 1 + barsAfter(last, time, barSeconds, skipWeekends);
  let low = 0;
  let high = times.length - 1;
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);
    if ((times[middle] ?? 0) <= time) low = middle;
    else high = middle;
  }
  const start = times[low] ?? time;
  const end = times[high] ?? time;
  return low + (end === start ? 0 : (time - start) / (end - start));
}

/** Open time of the bar at a whole index; the reverse of `timeToLogical`. */
export function logicalToTime(
  times: readonly number[],
  index: number,
  barSeconds: number,
  skipWeekends = false,
): number | null {
  const first = times[0];
  const last = times.at(-1);
  if (first === undefined || last === undefined) return null;
  if (index < 0) return timeAfter(first, index, barSeconds, skipWeekends);
  return (
    times[index] ??
    timeAfter(last, index - (times.length - 1), barSeconds, skipWeekends)
  );
}

export function distance(a: Px, b: Px): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function distanceToSegment(point: Px, a: Px, b: Px): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) return distance(point, a);
  const t = Math.max(
    0,
    Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / lengthSquared),
  );
  return distance(point, { x: a.x + t * dx, y: a.y + t * dy });
}

export function distanceToPolyline(
  point: Px,
  points: readonly Px[],
  closed = false,
): number {
  const ring = closed && points[0] ? [...points, points[0]] : points;
  let best = Infinity;
  for (let index = 1; index < ring.length; index += 1) {
    const a = ring[index - 1];
    const b = ring[index];
    if (a && b) best = Math.min(best, distanceToSegment(point, a, b));
  }
  return best;
}

/** Even-odd ray casting. */
export function pointInPolygon(point: Px, polygon: readonly Px[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const a = polygon[i];
    const b = polygon[j];
    if (!a || !b) return false;
    const crosses =
      a.y > point.y !== b.y > point.y &&
      point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x;
    if (crosses) inside = !inside;
  }
  return inside;
}

/** A straight line between two points. */
export type Segment = readonly [Px, Px];

/** The base line runs through the first two points; the parallel line passes through the third. */
export function channelLines(
  a: Px,
  b: Px,
  c: Px,
): { base: Segment; parallel: Segment; middle: Segment } {
  const slope = b.x === a.x ? 0 : (b.y - a.y) / (b.x - a.x);
  const offset = c.y - (a.y + slope * (c.x - a.x));
  const shift = (point: Px, by: number): Px => ({
    x: point.x,
    y: point.y + by,
  });
  return {
    base: [a, b],
    parallel: [shift(a, offset), shift(b, offset)],
    middle: [shift(a, offset / 2), shift(b, offset / 2)],
  };
}

/** Level 1 sits on the first point and level 0 on the second, as in a retracement. */
export function fibLevels(startPrice: number, endPrice: number) {
  return FIB_LEVELS.map((level) => ({
    level,
    price: endPrice + (startPrice - endPrice) * level,
  }));
}

/** Two wing points of an arrowhead pointing at `tip` from `from`. */
export function arrowHead(from: Px, tip: Px, size: number): [Px, Px] {
  const angle = Math.atan2(tip.y - from.y, tip.x - from.x);
  const wing = (turn: number): Px => ({
    x: tip.x - size * Math.cos(angle + turn),
    y: tip.y - size * Math.sin(angle + turn),
  });
  return [wing(Math.PI / 7), wing(-Math.PI / 7)];
}

/** Block arrow with its tip on `tip`; `direction` -1 points up, 1 points down. */
export function markerPolygon(tip: Px, direction: 1 | -1): Px[] {
  const at = (dx: number, dy: number): Px => ({
    x: tip.x + dx,
    y: tip.y - direction * dy,
  });
  return [
    at(0, 0),
    at(9, 10),
    at(4, 10),
    at(4, 24),
    at(-4, 24),
    at(-4, 10),
    at(-9, 10),
  ];
}

/** The swing from `a` to `b` projected from `c`: level 1 lands `b - a` away from it. */
export function fibExtensionLevels(a: number, b: number, c: number) {
  return FIB_EXTENSION_LEVELS.map((level) => ({
    level,
    price: c + (b - a) * level,
  }));
}

/**
 * The median runs from `a` through the middle of `b` and `c`; the parallels pass
 * through `b` and `c`. All three go on to the right edge. A median that does not
 * head right keeps its own length, as a line has no right edge to reach.
 */
export function pitchforkLines(a: Px, b: Px, c: Px, width: number) {
  const middle: Px = { x: (b.x + c.x) / 2, y: (b.y + c.y) / 2 };
  const dx = middle.x - a.x;
  const dy = middle.y - a.y;
  const through = (from: Px): readonly [Px, Px] => {
    if (dx <= 0) return [from, { x: from.x + dx, y: from.y + dy }];
    const t = Math.max(width - from.x, 0) / dx;
    return [from, { x: from.x + dx * t, y: from.y + dy * t }];
  };
  return { median: through(a), first: through(b), second: through(c) };
}

/** Ramer-Douglas-Peucker: the points that keep the path within `tolerance` of the original. */
export function simplifyPath(points: readonly Px[], tolerance: number): Px[] {
  const first = points[0];
  const last = points.at(-1);
  if (!first || !last || points.length < 3) return [...points];
  let worst = -1;
  let worstGap = 0;
  for (let index = 1; index < points.length - 1; index += 1) {
    const point = points[index];
    const gap = point ? distanceToSegment(point, first, last) : 0;
    if (gap > worstGap) {
      worstGap = gap;
      worst = index;
    }
  }
  if (worstGap <= tolerance) return [first, last];
  const left = simplifyPath(points.slice(0, worst + 1), tolerance);
  const right = simplifyPath(points.slice(worst), tolerance);
  return [...left, ...right.slice(1)];
}

/**
 * Time at a fractional bar index; the reverse of `timeToLogical`, which snapping
 * `coordinateToTime` cannot give for a point between two bars.
 */
export function fractionalTime(
  times: readonly number[],
  logical: number,
  barSeconds: number,
  skipWeekends = false,
): number | null {
  const whole = Math.floor(logical);
  const from = logicalToTime(times, whole, barSeconds, skipWeekends);
  const to = logicalToTime(times, whole + 1, barSeconds, skipWeekends);
  if (from === null || to === null) return null;
  return from + (logical - whole) * (to - from);
}
