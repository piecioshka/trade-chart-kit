import type { Logical } from 'lightweight-charts';

/** The part of a time scale that turns bar indexes into pixels and back. */
interface BarScale {
  logicalToCoordinate(logical: Logical): number | null;
  coordinateToLogical(x: number): number | null;
}

/** lightweight-charts brands its bar indexes. */
const toLogical = (value: number): Logical => value as Logical;

/** Pixels from a whole bar to the next one. */
function barWidth(scale: BarScale, whole: number): number | null {
  const from = scale.logicalToCoordinate(toLogical(whole));
  const to = scale.logicalToCoordinate(toLogical(whole + 1));
  return from === null || to === null ? null : to - from;
}

/**
 * Pixel of a bar index, also between two bars: the time scale itself places
 * whole bars only and puts any fraction at 0.
 */
export function logicalToX(scale: BarScale, logical: number): number | null {
  const whole = Math.floor(logical);
  const from = scale.logicalToCoordinate(toLogical(whole));
  const width = barWidth(scale, whole);
  return from === null || width === null
    ? null
    : from + (logical - whole) * width;
}

/** Bar index under a pixel with its fraction, which the time scale rounds away. */
export function xToLogical(scale: BarScale, x: number): number | null {
  const whole = scale.coordinateToLogical(x);
  if (whole === null) return null;
  const at = scale.logicalToCoordinate(toLogical(whole));
  const width = barWidth(scale, whole);
  return at === null || !width ? null : whole + (x - at) / width;
}
