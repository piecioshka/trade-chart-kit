import {
  type LineWidth,
  type PriceFormatCustom,
  type Time,
} from 'lightweight-charts';
import type { Candle } from '../types';
import { timeAfter } from '../time/barTime';

/** A space as wide as a digit, so padded prices keep their digits lined up. */
export const FIGURE_SPACE = '\u2007';

/** A price at `precision` decimals with a digit-wide space on each side. */
export const padPrice = (price: number, precision: number): string =>
  `${FIGURE_SPACE}${price.toFixed(precision)}${FIGURE_SPACE}`;

/**
 * Prices on the scale with a digit-wide space on each side: the scale grows by
 * about a fifth and the price sits in its middle, not against its left edge.
 */
export function scaleFormat(precision: number): PriceFormatCustom {
  return {
    type: 'custom',
    minMove: 10 ** -precision,
    formatter: (price: number) => padPrice(price, precision),
  };
}

/** The most a logarithmic scale may span: its bottom never reaches zero. */
const MAX_LOG_RATIO = 10_000;

export interface PriceRange {
  from: number;
  to: number;
}

/** A price range `factor` times as tall around its middle, as the scale shows it. */
export function zoomPriceRange(
  { from, to }: PriceRange,
  factor: number,
  logarithmic: boolean,
): PriceRange {
  if (!logarithmic) {
    const middle = (from + to) / 2;
    const half = ((to - from) / 2) * factor;
    return { from: middle - half, to: middle + half };
  }
  const bottom = Math.max(from, to / MAX_LOG_RATIO);
  const middle = Math.sqrt(bottom * to);
  const half = Math.min(
    Math.sqrt(to / bottom) ** factor,
    Math.sqrt(MAX_LOG_RATIO),
  );
  return { from: middle / half, to: middle * half };
}

/** lightweight-charts takes widths 1 to 4 only. */
export function toLineWidth(width: number): LineWidth {
  if (width <= 1) return 1;
  if (width === 2) return 2;
  if (width === 3) return 3;
  return 4;
}

/**
 * The bars live-update state was built on. A new bar, or history loaded
 * anew (new candle objects), means the state has to be built again.
 */
export interface ClosedBars {
  length: number;
  first: Candle | undefined;
  /** The newest closed bar; the one after it is still forming. */
  last: Candle | undefined;
}

export const closedBarsOf = (candles: readonly Candle[]): ClosedBars => ({
  length: candles.length,
  first: candles.length > 1 ? candles[0] : undefined,
  last: candles.at(-2),
});

export const sameClosedBars = (a: ClosedBars, b: ClosedBars) =>
  a.length === b.length && a.first === b.first && a.last === b.last;

/** The Heikin Ashi bar after `previous`, as `heikinAshi` builds the series. */
export function nextHeikinAshi(
  previous: Candle | undefined,
  candle: Candle,
): Candle {
  const close = (candle.open + candle.high + candle.low + candle.close) / 4;
  const open = previous
    ? (previous.open + previous.close) / 2
    : (candle.open + candle.close) / 2;
  return {
    ...candle,
    open,
    close,
    high: Math.max(candle.high, open, close),
    low: Math.min(candle.low, open, close),
  };
}

/** lightweight-charts brands its timestamps; our candles already hold UTC seconds. */
export const timeToSeconds = (time: Time | undefined): number | null =>
  typeof time === 'number' ? time : null;

/** The middle of a baseline chart: the average close of the bars. */
export function averageClose(candles: readonly Candle[]): number {
  if (candles.length === 0) return 0;
  return (
    candles.reduce((sum, candle) => sum + candle.close, 0) / candles.length
  );
}

/**
 * Time at a logical bar index, also past the newest bar where the time scale
 * has no bars: whole bars of `timeframeSeconds` after it. Left of the first
 * bar it stays at the first bar.
 */
export function extrapolateTime(
  candles: readonly Candle[],
  logical: number | undefined,
  timeframeSeconds: number,
  skipWeekends = false,
): number | null {
  const last = candles.at(-1);
  const first = candles[0];
  if (logical === undefined || !last || !first) return null;
  if (logical < 0) return first.time;
  return timeAfter(
    last.time,
    Math.round(logical - (candles.length - 1)),
    timeframeSeconds,
    skipWeekends,
  );
}

/**
 * How new candles relate to the shown ones. `tail`: the same history with the
 * newest bar updated or one bar added. `prepend`: older history loaded in
 * front, ending on the same bar.
 */
export function candleUpdateKind(
  previous: readonly Candle[],
  next: readonly Candle[],
): { tail: boolean; prepend: boolean } {
  const previousFirst = previous[0];
  const tail =
    previousFirst !== undefined &&
    next[0]?.time === previousFirst.time &&
    (next.length === previous.length || next.length === previous.length + 1);
  const prepend =
    previous.length > 0 &&
    next.length > previous.length &&
    next.at(-1)?.time === previous.at(-1)?.time;
  return { tail, prepend };
}
