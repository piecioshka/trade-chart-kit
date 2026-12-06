import { describe, expect, it } from 'vitest';
import type { Candle } from '../types';
import { CHART_TYPES, heikinAshi, isChartType } from './chartTypes';

const candle = (
  open: number,
  high: number,
  low: number,
  close: number,
): Candle => ({ time: 0, open, high, low, close, volume: 1 });

describe('heikinAshi', () => {
  it('averages the bar for the close and the previous body for the open', () => {
    const [first, second] = heikinAshi([
      candle(10, 14, 8, 12),
      candle(12, 16, 11, 15),
    ]);
    expect(first).toMatchObject({ open: 11, close: 11, high: 14, low: 8 });
    expect(second?.open).toBe(11);
    expect(second?.close).toBe(13.5);
    expect(second?.high).toBe(16);
    expect(second?.low).toBe(11);
  });
});

describe('chart types', () => {
  it('knows its types and nothing else', () => {
    expect(CHART_TYPES).toContain('candles');
    expect(isChartType('area')).toBe(true);
    expect(isChartType('renko')).toBe(false);
  });
});
