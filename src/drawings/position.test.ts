import { describe, expect, it } from 'vitest';
import type { Candle } from '../types';
import { positionHandles } from './handles';
import {
  averageRange,
  constrainPoints,
  positionPoints,
  positionStats,
} from './position';

const at = { time: 1000, price: 100 };

describe('positionPoints', () => {
  it('puts a long target 4 ranges above and its stop 2 below', () => {
    const [entry, target, stop] = positionPoints('long', at, 1, 60, false);
    expect(entry).toEqual(at);
    expect(target?.price).toBe(104);
    expect(stop?.price).toBe(98);
    expect(target?.time).toBe(1000 + 20 * 60);
  });

  it('spans as many bars over a hidden weekend', () => {
    // Friday 1970-01-02 20:00 UTC: 4 bars of it are left, the other 16 are Monday's.
    const friday = { time: 158_400, price: 100 };
    const [, target] = positionPoints('long', friday, 1, 3600, true);
    expect(target?.time).toBe(345_600 + 16 * 3600);
    const [, plain] = positionPoints('long', friday, 1, 3600, false);
    expect(plain?.time).toBe(158_400 + 20 * 3600);
  });

  it('mirrors a short', () => {
    const [, target, stop] = positionPoints('short', at, 1, 60, false);
    expect(target?.price).toBe(96);
    expect(stop?.price).toBe(102);
  });
});

describe('positionStats', () => {
  it('starts at a reward to risk of 2', () => {
    const stats = positionStats(positionPoints('long', at, 1, 60, false));
    expect(stats).toEqual({
      reward: 4,
      risk: 2,
      rewardPercent: 4,
      riskPercent: 2,
      ratio: 2,
    });
  });

  it('a stop dragged over the entry stays at the entry with ratio 0', () => {
    const points = constrainPoints('long', [
      at,
      { time: 2000, price: 104 },
      { time: 1000, price: 110 },
    ]);
    expect(points[2]?.price).toBe(100);
    const stats = positionStats(points);
    expect(stats.risk).toBe(0);
    expect(stats.ratio).toBe(0);
    expect(Number.isFinite(stats.riskPercent)).toBe(true);
  });
});

describe('constrainPoints', () => {
  it('keeps a short target below and its stop above the entry', () => {
    const points = constrainPoints('short', [
      at,
      { time: 2000, price: 105 },
      { time: 1000, price: 95 },
    ]);
    expect(points.map((point) => point.price)).toEqual([100, 100, 100]);
  });

  it('keeps the right edge from passing the left one', () => {
    const points = constrainPoints('long', [
      at,
      { time: 500, price: 104 },
      { time: 1000, price: 98 },
    ]);
    expect(points[1]?.time).toBe(1000);
  });

  it('leaves other drawings alone', () => {
    const points = [at, { time: 2, price: 1 }];
    expect(constrainPoints('trend', points)).toBe(points);
  });
});

describe('averageRange', () => {
  const candle = (high: number, low: number): Candle => ({
    time: 0,
    open: low,
    high,
    low,
    close: high,
    volume: 0,
  });

  it('averages the last 14 bars', () => {
    const candles = [
      candle(50, 0),
      ...Array.from({ length: 14 }, () => candle(12, 10)),
    ];
    expect(averageRange(candles, 100)).toBe(2);
  });

  it('uses what there is when there are fewer bars', () => {
    expect(averageRange([candle(13, 10)], 100)).toBe(3);
  });

  it('never gives 0', () => {
    expect(averageRange([], 100)).toBeGreaterThan(0);
    expect(averageRange([candle(10, 10)], 100)).toBeGreaterThan(0);
  });
});

describe('positionHandles', () => {
  it('moves the edge, the entry and each price on its own', () => {
    const handles = positionHandles([
      { x: 0, y: 50 },
      { x: 100, y: 10 },
      { x: 0, y: 70 },
    ]);
    const moves = handles.map((handle) => handle.moves);
    expect(moves).toContainEqual({ time: 0, price: 0 });
    expect(moves).toContainEqual({ time: null, price: 1 });
    expect(moves).toContainEqual({ time: null, price: 2 });
    expect(moves).toContainEqual({ time: 1, price: null });
  });
});
