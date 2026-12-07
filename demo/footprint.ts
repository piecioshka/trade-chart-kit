import type { Candle, FootprintBar } from '../src/index';

/** Bars the playground gives the footprint: the newest ones. */
const FOOTPRINT_BARS = 60;
const ROWS = 6;

/** A repeatable volume at a bar and a row: no randomness, the specs compare pixels. */
const sizeAt = (time: number, row: number, side: number) =>
  1 + Math.abs(Math.sin(time / 700 + row * 1.7 + side)) * 40;

/** Fake trades for the newest bars: `ROWS` price levels between each bar's low and high. */
export function demoFootprint(candles: readonly Candle[]): FootprintBar[] {
  return candles.slice(-FOOTPRINT_BARS).map((candle) => {
    const gap = (candle.high - candle.low) / ROWS;
    const levels = new Map(
      Array.from({ length: ROWS }, (_, row) => [
        Number((candle.low + gap * row).toFixed(2)),
        {
          buy: Number(sizeAt(candle.time, row, 0).toFixed(1)),
          sell: Number(sizeAt(candle.time, row, 2).toFixed(1)),
        },
      ]),
    );
    return { time: candle.time, levels };
  });
}
