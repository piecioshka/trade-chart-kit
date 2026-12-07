import { describe, expect, it } from 'vitest';
import type { Candle } from '../types';
import {
  alignCompare,
  changeInView,
  pointAtOrAfter,
  pointAtOrBefore,
  tickPoint,
  updateFrom,
} from './compare';

const candle = (time: number, close: number): Candle => ({
  time,
  open: close,
  high: close,
  low: close,
  close,
  volume: 1,
});

describe('alignCompare', () => {
  it('adds no times the main instrument lacks', () => {
    const compared = [
      candle(0, 1),
      candle(60, 2),
      candle(90, 3),
      candle(120, 4),
    ];
    const points = alignCompare(compared, [0, 120]);
    expect(points.map((point) => point.time)).toEqual([0, 120]);
  });

  it('takes the newest close up to the end of the main bar', () => {
    // The main bar at 0 lasts until 120: the candle opened at 60 is inside it.
    const compared = [candle(0, 1), candle(60, 2), candle(120, 3)];
    expect(alignCompare(compared, [0, 120])).toEqual([
      { time: 0, value: 2 },
      { time: 120, value: 3 },
    ]);
  });

  it('carries the last close over a gap', () => {
    // The compared instrument has no candle from 60 to 240 (a closed market).
    const compared = [candle(0, 5), candle(60, 6), candle(300, 7)];
    expect(alignCompare(compared, [0, 60, 120, 180, 240, 300])).toEqual([
      { time: 0, value: 5 },
      { time: 60, value: 6 },
      { time: 120, value: 6 },
      { time: 180, value: 6 },
      { time: 240, value: 6 },
      { time: 300, value: 7 },
    ]);
  });

  it('leaves nothing before its first candle', () => {
    const compared = [candle(180, 9), candle(240, 10)];
    expect(alignCompare(compared, [0, 60, 120, 180, 240])).toEqual([
      { time: 180, value: 9 },
      { time: 240, value: 10 },
    ]);
  });

  it('gives the last main bar the newest close', () => {
    const compared = [candle(0, 1), candle(60, 2), candle(90, 3)];
    expect(alignCompare(compared, [0, 60])).toEqual([
      { time: 0, value: 1 },
      { time: 60, value: 3 },
    ]);
  });

  it('is empty without candles or times', () => {
    expect(alignCompare([], [0, 60])).toEqual([]);
    expect(alignCompare([candle(0, 1)], [])).toEqual([]);
  });
});

describe('changeInView', () => {
  const points = [
    { time: 0, value: 100 },
    { time: 60, value: 110 },
    { time: 120, value: 99 },
    { time: 180, value: 120 },
  ];

  it('measures from the first bar in view to the bar under the pointer', () => {
    expect(changeInView(points, 60, 120)).toBeCloseTo(-10, 6);
    expect(changeInView(points, 0, 180)).toBeCloseTo(20, 6);
  });

  it('measures to the newest bar without a pointer', () => {
    expect(changeInView(points, 60, null)).toBeCloseTo(
      (120 / 110 - 1) * 100,
      6,
    );
  });

  it('starts at its own first bar when it begins after the view', () => {
    const late = [
      { time: 120, value: 50 },
      { time: 180, value: 60 },
    ];
    expect(changeInView(late, 0, 180)).toBeCloseTo(20, 6);
  });

  it('has no change before its first bar or past an empty line', () => {
    expect(changeInView(points, 120, 60)).toBeNull();
    expect(changeInView([], 0, null)).toBeNull();
  });
});

describe('point lookups', () => {
  const points = [
    { time: 10, value: 1 },
    { time: 20, value: 2 },
    { time: 30, value: 3 },
  ];

  it('finds the point at or before and at or after a time', () => {
    expect(pointAtOrBefore(points, 25)?.time).toBe(20);
    expect(pointAtOrBefore(points, 5)).toBeUndefined();
    expect(pointAtOrAfter(points, 25)?.time).toBe(30);
    expect(pointAtOrAfter(points, 31)).toBeUndefined();
  });
});

describe('updateFrom', () => {
  const line = (...values: number[]) =>
    values.map((value, index) => ({ time: index * 60, value }));

  it('is -1 when nothing changed', () => {
    expect(updateFrom(line(1, 2, 3), line(1, 2, 3))).toBe(-1);
  });

  it('updates the newest point and appended ones', () => {
    expect(updateFrom(line(1, 2, 3), line(1, 2, 4))).toBe(2);
    expect(updateFrom(line(1, 2, 3), line(1, 2, 3, 4))).toBe(3);
    expect(updateFrom(line(1, 2, 3), line(1, 2, 4, 5))).toBe(2);
  });

  it('sets the series again when an older point changed or the line shrank', () => {
    expect(updateFrom(line(1, 2, 3), line(1, 9, 3))).toBeNull();
    expect(updateFrom(line(1, 2, 3), line(1, 2))).toBeNull();
  });
});

describe('updateFrom on a first load', () => {
  it('sets an empty series at once instead of updating point by point', () => {
    expect(updateFrom([], [{ time: 0, value: 1 }])).toBeNull();
    expect(updateFrom([], [])).toBe(-1);
  });

  it('never updates with a time older than the shown newest one', () => {
    const shown = [
      { time: 0, value: 1 },
      { time: 60, value: 2 },
    ];
    expect(
      updateFrom(shown, [
        { time: 0, value: 1 },
        { time: 30, value: 2 },
      ]),
    ).toBeNull();
  });
});

describe('tickPoint', () => {
  const points = [
    { time: 0, value: 1 },
    { time: 60, value: 2 },
  ];

  it('moves the last point to the newest close', () => {
    expect(tickPoint(points, [candle(0, 1), candle(60, 7)], 60)).toEqual({
      time: 60,
      value: 7,
    });
  });

  it('needs the full pass when the line has no point on the last bar', () => {
    expect(tickPoint(points, [candle(0, 1)], 120)).toBeNull();
    expect(tickPoint([], [candle(0, 1)], 0)).toBeNull();
    expect(tickPoint(points, [], 60)).toBeNull();
  });
});
