import { describe, expect, it } from 'vitest';
import type { Candle } from '../types';
import { gradientColor, gradientRange } from './lineGradient';

const closes = (...values: number[]): Candle[] =>
  values.map((close, index) => ({
    time: index * 60,
    open: close,
    high: close + 50,
    low: close - 50,
    close,
    volume: 1,
  }));

describe('gradientRange', () => {
  const candles = closes(10, 20, 40, 30, 90);

  it('spans the closes in view, not the highs and lows', () => {
    expect(gradientRange('line', candles, { from: 1, to: 3 })).toEqual({
      low: 20,
      high: 40,
    });
  });

  it('spans every bar while the chart has no range yet', () => {
    expect(gradientRange('step', candles, null)).toEqual({
      low: 10,
      high: 90,
    });
  });

  it('is off on other chart types and with no bars in view', () => {
    expect(gradientRange('area', candles, null)).toBeNull();
    expect(gradientRange('candles', candles, null)).toBeNull();
    expect(gradientRange('line', [], null)).toBeNull();
    expect(gradientRange('line', candles, { from: 9, to: 20 })).toBeNull();
  });
});

describe('gradientColor', () => {
  const range = { low: 10, high: 20 };

  it('goes from blue at the lowest close to violet at the highest', () => {
    expect(gradientColor(10, range)).toBe('#4a90e2');
    expect(gradientColor(15, range)).toBe('#7360f1');
    expect(gradientColor(20, range)).toBe('#9b30ff');
  });

  it('clamps the bars out of view to the ends', () => {
    expect(gradientColor(5, range)).toBe('#4a90e2');
    expect(gradientColor(50, range)).toBe('#9b30ff');
  });

  it('is violet on a flat line', () => {
    expect(gradientColor(10, { low: 10, high: 10 })).toBe('#9b30ff');
  });
});
