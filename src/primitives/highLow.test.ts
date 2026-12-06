import { describe, expect, it } from 'vitest';
import type { Candle } from '../types';
import { barsInRange, highLow } from './highLow';

const bar = (time: number, high: number, low: number): Candle => ({
  time,
  open: low,
  high,
  low,
  close: high,
  volume: 1,
});

describe('highLow', () => {
  it('takes the extremes of every loaded bar', () => {
    const candles = [bar(0, 200, 50), bar(3600, 105, 10), bar(7200, 110, 99)];
    expect(highLow(candles)).toEqual({ high: 200, low: 10 });
  });

  it('has nothing without bars', () => {
    expect(highLow([])).toBeNull();
  });
});

describe('barsInRange', () => {
  const candles = [0, 1, 2, 3, 4].map((index) =>
    bar(index * 3600, 100 + index, 90 - index),
  );

  it('takes the bars in view, partly shown edge bars included', () => {
    expect(barsInRange(candles, { from: 1.4, to: 2.6 })).toEqual(
      candles.slice(1, 4),
    );
    expect(highLow(barsInRange(candles, { from: 1, to: 2 }))).toEqual({
      high: 102,
      low: 88,
    });
  });

  it('clamps to the loaded bars and keeps all without a range', () => {
    expect(barsInRange(candles, { from: -10, to: 20 })).toEqual(candles);
    expect(barsInRange(candles, { from: 8, to: 12 })).toEqual([]);
    expect(barsInRange(candles, null)).toBe(candles);
  });
});
