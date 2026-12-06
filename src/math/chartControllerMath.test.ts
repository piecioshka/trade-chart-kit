import { describe, expect, it } from 'vitest';
import type { Candle } from '../types';
import { heikinAshi } from './chartTypes';
import {
  averageClose,
  candleUpdateKind,
  closedBarsOf,
  extrapolateTime,
  nextHeikinAshi,
  padPrice,
  sameClosedBars,
  scaleFormat,
  zoomPriceRange,
  timeToSeconds,
  toLineWidth,
} from './chartControllerMath';
import { toTime } from '../time/time';

const HOUR = 3600;

const candle = (
  time: number,
  open: number,
  high: number,
  low: number,
  close: number,
): Candle => ({ time, open, high, low, close, volume: 1 });

/** One flat bar per close, an hour apart. */
const bars = (closes: number[]): Candle[] =>
  closes.map((close, index) =>
    candle(index * HOUR, close, close, close, close),
  );

describe('zoomPriceRange', () => {
  it('keeps the middle of the range in place', () => {
    const range = zoomPriceRange({ from: 80, to: 120 }, 0.5, false);
    expect(range).toEqual({ from: 90, to: 110 });
  });

  it('keeps the middle of a logarithmic scale in place', () => {
    const range = zoomPriceRange({ from: 10, to: 1000 }, 0.5, true);
    expect(range.from).toBeCloseTo(100 / Math.sqrt(10));
    expect(range.to).toBeCloseTo(100 * Math.sqrt(10));
  });

  it('never takes a logarithmic scale down to zero', () => {
    expect(zoomPriceRange({ from: 0, to: 100 }, 5, true).from).toBeGreaterThan(
      0,
    );
  });
});

describe('scaleFormat', () => {
  it('pads the price with a digit-wide space on each side', () => {
    expect(scaleFormat(2).type).toBe('custom');
    expect(padPrice(1234.5, 2)).toBe('\u20071234.50\u2007');
  });

  it('moves by one step of the precision', () => {
    expect(scaleFormat(3).minMove).toBeCloseTo(0.001, 12);
    expect(scaleFormat(0).minMove).toBe(1);
  });

  it('rounds to whole numbers at precision 0', () => {
    expect(padPrice(99.6, 0)).toBe('\u2007100\u2007');
  });
});

describe('toLineWidth', () => {
  it('keeps the widths lightweight-charts takes', () => {
    expect([1, 2, 3, 4].map(toLineWidth)).toEqual([1, 2, 3, 4]);
  });

  it('clamps thinner lines to 1 and thicker ones to 4', () => {
    expect(toLineWidth(0)).toBe(1);
    expect(toLineWidth(-3)).toBe(1);
    expect(toLineWidth(7)).toBe(4);
  });

  it('takes a fractional width above 1 as the thickest', () => {
    // Only exact 2 and 3 map to themselves; 1.5 or 2.5 fall through to 4.
    // Stored widths are validated against whole values, so this is unreachable today.
    expect(toLineWidth(1.5)).toBe(4);
    expect(toLineWidth(2.5)).toBe(4);
  });
});

describe('closed bars', () => {
  const series = bars([10, 11, 12]);

  it('takes the first bar and the one before the forming bar', () => {
    expect(closedBarsOf(series)).toEqual({
      length: 3,
      first: series[0],
      last: series[1],
    });
  });

  it('has no closed bars with one bar or none', () => {
    expect(closedBarsOf([])).toEqual({
      length: 0,
      first: undefined,
      last: undefined,
    });
    expect(closedBarsOf(series.slice(0, 1))).toEqual({
      length: 1,
      first: undefined,
      last: undefined,
    });
  });

  it('stays the same while only the forming bar changes', () => {
    const updated = [...series.slice(0, -1), candle(2 * HOUR, 12, 15, 9, 14)];
    expect(sameClosedBars(closedBarsOf(series), closedBarsOf(updated))).toBe(
      true,
    );
  });

  it('changes when a bar opens', () => {
    const grown = [...series, candle(3 * HOUR, 13, 13, 13, 13)];
    expect(sameClosedBars(closedBarsOf(series), closedBarsOf(grown))).toBe(
      false,
    );
  });

  it('changes when the history is loaded anew, even with equal values', () => {
    expect(
      sameClosedBars(closedBarsOf(series), closedBarsOf(bars([10, 11, 12]))),
    ).toBe(false);
  });
});

describe('nextHeikinAshi', () => {
  const series = [
    candle(0, 10, 14, 9, 12),
    candle(HOUR, 12, 13, 8, 9),
    candle(2 * HOUR, 9, 16, 9, 15),
  ];

  it('builds the first bar from its own open and close', () => {
    expect(nextHeikinAshi(undefined, candle(0, 10, 14, 9, 12))).toEqual({
      time: 0,
      open: 11,
      high: 14,
      low: 9,
      close: 11.25,
      volume: 1,
    });
  });

  it('matches the full Heikin Ashi series bar by bar', () => {
    const full = heikinAshi(series);
    const [, second, third] = series;
    if (!second || !third) throw new Error('expected three bars');
    expect(nextHeikinAshi(full[0], second)).toEqual(full[1]);
    expect(nextHeikinAshi(full[1], third)).toEqual(full[2]);
  });

  it('widens the range to take in the open and close', () => {
    const previous = candle(0, 20, 20, 20, 20);
    const next = nextHeikinAshi(previous, candle(HOUR, 10, 11, 9, 10));
    expect(next.open).toBe(20);
    expect(next.high).toBe(20);
    expect(next.low).toBe(9);
  });
});

describe('timeToSeconds', () => {
  it('reads UTC timestamps and rejects business days and strings', () => {
    expect(timeToSeconds(toTime(1700000000))).toBe(1700000000);
    expect(timeToSeconds({ year: 2026, month: 1, day: 2 })).toBeNull();
    expect(timeToSeconds('2026-01-02')).toBeNull();
    expect(timeToSeconds(undefined)).toBeNull();
  });
});

describe('averageClose', () => {
  it('averages the closes', () => {
    expect(averageClose(bars([10, 20, 30, 40]))).toBe(25);
  });

  it('is 0 without bars', () => {
    expect(averageClose([])).toBe(0);
  });
});

describe('extrapolateTime', () => {
  const series = bars([10, 11, 12]);

  it('counts whole bars past the newest one', () => {
    expect(extrapolateTime(series, 2, HOUR)).toBe(2 * HOUR);
    expect(extrapolateTime(series, 5, HOUR)).toBe(5 * HOUR);
    expect(extrapolateTime(series, 4.4, HOUR)).toBe(4 * HOUR);
    expect(extrapolateTime(series, 4.6, HOUR)).toBe(5 * HOUR);
  });

  it('steps by the timeframe, not by the bar spacing', () => {
    expect(extrapolateTime(series, 4, 60)).toBe(2 * HOUR + 2 * 60);
  });

  it('stays at the first bar left of it', () => {
    expect(extrapolateTime(series, -3, HOUR)).toBe(0);
  });

  it('has no time without bars or a logical index', () => {
    expect(extrapolateTime([], 3, HOUR)).toBeNull();
    expect(extrapolateTime(series, undefined, HOUR)).toBeNull();
  });
});

describe('candleUpdateKind', () => {
  const series = bars([10, 11, 12]);

  it('takes an update of the newest bar as a tail update', () => {
    const updated = [...series.slice(0, -1), candle(2 * HOUR, 12, 14, 12, 13)];
    expect(candleUpdateKind(series, updated)).toEqual({
      tail: true,
      prepend: false,
    });
  });

  it('takes one new bar as a tail update', () => {
    const grown = [...series, candle(3 * HOUR, 13, 13, 13, 13)];
    expect(candleUpdateKind(series, grown).tail).toBe(true);
  });

  it('takes two new bars as a full reload', () => {
    const grown = bars([10, 11, 12, 13, 14]);
    expect(candleUpdateKind(series, grown)).toEqual({
      tail: false,
      prepend: false,
    });
  });

  it('takes older bars in front, ending on the same bar, as a prepend', () => {
    const older = [candle(-2 * HOUR, 8, 8, 8, 8), candle(-HOUR, 9, 9, 9, 9)];
    expect(candleUpdateKind(series, [...older, ...series])).toEqual({
      tail: false,
      prepend: true,
    });
  });

  it('takes the first load as neither', () => {
    expect(candleUpdateKind([], series)).toEqual({
      tail: false,
      prepend: false,
    });
  });

  it('takes another history (a new symbol) as neither', () => {
    const other = bars([1, 2, 3]).map((bar) => ({
      ...bar,
      time: bar.time + 100 * HOUR,
    }));
    expect(candleUpdateKind(series, other)).toEqual({
      tail: false,
      prepend: false,
    });
  });
});
