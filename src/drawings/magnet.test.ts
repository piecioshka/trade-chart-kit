import { describe, expect, it } from 'vitest';
import type { Candle } from '../types';
import { snapPrice } from './magnet';

const candle: Candle = {
  time: 0,
  open: 102,
  high: 110,
  low: 95,
  close: 105,
  volume: 1,
};

/** One pixel per price unit, measured from the price the pointer is at. */
const distanceFrom = (price: number) => (other: number) =>
  Math.abs(other - price);

describe('snapPrice', () => {
  it('snaps to the nearest of open, high, low and close', () => {
    expect(snapPrice(108, candle, distanceFrom(108), 30)).toBe(110);
    expect(snapPrice(96, candle, distanceFrom(96), 30)).toBe(95);
    expect(snapPrice(103, candle, distanceFrom(103), 30)).toBe(102);
    expect(snapPrice(106, candle, distanceFrom(106), 30)).toBe(105);
  });

  it('leaves a price too far from all four', () => {
    expect(snapPrice(150, candle, distanceFrom(150), 30)).toBe(150);
    expect(snapPrice(50, candle, distanceFrom(50), 30)).toBe(50);
  });

  it('measures the distance in pixels, not in price', () => {
    // 10 price units are 100 px here, so the high is out of reach.
    const far = (other: number) => Math.abs(other - 120) * 10;
    expect(snapPrice(120, candle, far, 30)).toBe(120);
  });
});
