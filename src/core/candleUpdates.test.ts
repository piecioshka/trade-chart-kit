import { describe, expect, it } from 'vitest';
import type { Candle } from '../types';
import { candlesKind } from './candleUpdates';

const bars = (times: number[]): Candle[] =>
  times.map((time) => ({
    time,
    open: 1,
    high: 2,
    low: 0,
    close: 1,
    volume: 10,
  }));

describe('candlesKind', () => {
  it('tells a tick of the newest bar', () => {
    expect(candlesKind(bars([1, 2, 3]), bars([1, 2, 3]))).toBe('tick');
  });

  it('tells one bar appended', () => {
    expect(candlesKind(bars([1, 2]), bars([1, 2, 3]))).toBe('append');
  });

  it('tells older history in front', () => {
    expect(candlesKind(bars([3, 4]), bars([1, 2, 3, 4]))).toBe('prepend');
  });

  it('resets on the first load and on other history', () => {
    expect(candlesKind([], bars([1]))).toBe('reset');
    expect(candlesKind(bars([1, 2]), bars([5, 6]))).toBe('reset');
    expect(candlesKind(bars([1, 2]), [])).toBe('reset');
  });
});
