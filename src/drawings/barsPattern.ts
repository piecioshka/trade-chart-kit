import type { Candle } from '../types';
import { fractionalTime, timeToLogical, type Px } from './geometry';
import type { BarsMode, DrawingPoint, PatternBar } from './model';

/** Fewer bars are no pattern. */
export const PATTERN_MIN_BARS = 2;

export interface BarsPattern {
  /** First bar at the top and last bar at the bottom of the copied bars. */
  points: [DrawingPoint, DrawingPoint];
  bars: PatternBar[];
}

/** Copies the bars between two times, in either order; null when there are too few. */
export function copyBars(
  candles: readonly Candle[],
  a: number,
  b: number,
): BarsPattern | null {
  const from = Math.min(a, b);
  const to = Math.max(a, b);
  const range = candles.filter(({ time }) => time >= from && time <= to);
  const first = range[0];
  const last = range.at(-1);
  if (!first || !last || range.length < PATTERN_MIN_BARS) return null;
  const { high, low } = priceRange(range);
  return {
    points: [
      { time: first.time, price: high },
      { time: last.time, price: low },
    ],
    bars: range.map((bar) => ({
      open: bar.open,
      high: bar.high,
      low: bar.low,
      close: bar.close,
    })),
  };
}

function priceRange(bars: readonly PatternBar[]): {
  high: number;
  low: number;
} {
  return bars.reduce(
    (range, bar) => ({
      high: Math.max(range.high, bar.high),
      low: Math.min(range.low, bar.low),
    }),
    { high: -Infinity, low: Infinity },
  );
}

/** The two prices a mode draws a bar between; lines have the same one twice. */
function barSpan(bar: PatternBar, mode: BarsMode): [number, number] {
  switch (mode) {
    case 'highLow':
      return [bar.high, bar.low];
    case 'openClose':
      return [bar.open, bar.close];
    case 'middle': {
      const middle = (bar.high + bar.low) / 2;
      return [middle, middle];
    }
    default:
      return [bar[mode], bar[mode]];
  }
}

export const isLineMode = (mode: BarsMode): boolean =>
  mode !== 'highLow' && mode !== 'openClose';

/**
 * Pixels of every bar, spread evenly between the two corners. The first corner
 * stands for the highest price, so corners the other way around draw the
 * pattern mirrored or flipped.
 */
export function placeBars(
  bars: readonly PatternBar[],
  mode: BarsMode,
  [a, b]: readonly DrawingPoint[],
  [from, to]: readonly Px[],
  priceToY: (price: number) => number | null,
): { x: number; from: number; to: number }[] {
  if (!a || !b || !from || !to) return [];
  const { high, low } = priceRange(bars);
  const place = (price: number) =>
    priceToY(
      a.price +
        (high === low ? 0.5 : (high - price) / (high - low)) *
          (b.price - a.price),
    );
  const step = (to.x - from.x) / Math.max(bars.length - 1, 1);
  return bars.flatMap((bar, index) => {
    const [start, end] = barSpan(bar, mode).map(place);
    return start === null ||
      start === undefined ||
      end === null ||
      end === undefined
      ? []
      : [{ x: from.x + index * step, from: start, to: end }];
  });
}

/**
 * Points moved by whole bars rather than by time, so a pattern keeps its width
 * over a closed market and past the newest bar.
 */
export function moveByBars(
  original: readonly DrawingPoint[],
  start: DrawingPoint,
  current: DrawingPoint,
  times: readonly number[],
  barSeconds: number,
  skipWeekends: boolean,
): DrawingPoint[] {
  const barOf = (time: number) =>
    timeToLogical(times, time, barSeconds, skipWeekends);
  const from = barOf(start.time);
  const to = barOf(current.time);
  return original.map((point) => {
    const bar = barOf(point.time);
    const time =
      from === null || to === null || bar === null
        ? null
        : fractionalTime(times, bar + to - from, barSeconds, skipWeekends);
    return {
      time: time ?? point.time,
      price: point.price + current.price - start.price,
    };
  });
}

/** The same corners with their times swapped, which draws the bars right to left. */
export const mirrorPoints = ([
  a,
  b,
]: readonly DrawingPoint[]): DrawingPoint[] =>
  a && b
    ? [
        { time: b.time, price: a.price },
        { time: a.time, price: b.price },
      ]
    : [];

/** The same corners with their prices swapped, which draws the bars upside down. */
export const flipPoints = ([a, b]: readonly DrawingPoint[]): DrawingPoint[] =>
  a && b
    ? [
        { time: a.time, price: b.price },
        { time: b.time, price: a.price },
      ]
    : [];
