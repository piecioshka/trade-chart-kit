import type { Candle } from '../src/index';

export const STEP = 300;
/** The newest generated bar opens at 2026-12-06 12:00 UTC, so the specs know their times. */
export const LAST_TIME = Date.UTC(2026, 11, 6, 12, 0) / 1000;

/** A repeatable price at a bar time: no randomness, the specs compare pixels and ranges. */
const priceAt = (time: number) =>
  80 + Math.sin(time / 9000) * 2 + Math.sin(time / 1700) * 0.6;

export function candleAt(time: number, step = STEP): Candle {
  const open = priceAt(time - step);
  const close = priceAt(time);
  return {
    time,
    open,
    high: Math.max(open, close) + 0.15,
    low: Math.min(open, close) - 0.15,
    close,
    volume: 100 + Math.round(Math.abs(Math.sin(time / 2300)) * 900),
  };
}

/** `count` bars of `step` seconds (5 minutes by default), the newest one opening at `last`. */
export function generateCandles(
  count: number,
  last = LAST_TIME,
  step = STEP,
): Candle[] {
  return Array.from({ length: count }, (_, index) =>
    candleAt(last - (count - 1 - index) * step, step),
  );
}

/** The newest bar open for a bar length: `LAST_TIME` rounded down to a whole bar. */
export const lastTimeFor = (step: number): number =>
  Math.floor(LAST_TIME / step) * step;

/** The newest bar with a new close, as a live price tick changes it. */
export function tick(candle: Candle, change: number): Candle {
  const close = candle.close + change;
  return {
    ...candle,
    close,
    high: Math.max(candle.high, close),
    low: Math.min(candle.low, close),
    volume: candle.volume + 1,
  };
}
