import { describe, expect, it } from 'vitest';
import {
  copyBars,
  flipPoints,
  mirrorPoints,
  moveByBars,
  placeBars,
} from './barsPattern';
import type { DrawingPoint } from './model';

const candles = [10, 20, 30, 40].map((low, index) => ({
  time: index * 60,
  open: low + 2,
  high: low + 10,
  low,
  close: low + 8,
  volume: 1,
}));

describe('copyBars', () => {
  it('copies the bars between two times in either order', () => {
    const pattern = copyBars(candles, 180, 60);
    expect(pattern?.points).toEqual([
      { time: 60, price: 50 },
      { time: 180, price: 20 },
    ]);
    expect(pattern?.bars).toHaveLength(3);
    expect(pattern?.bars[0]).toEqual({
      open: 22,
      high: 30,
      low: 20,
      close: 28,
    });
  });

  it('needs at least two bars', () => {
    expect(copyBars(candles, 60, 60)).toBeNull();
    expect(copyBars(candles, 600, 900)).toBeNull();
  });
});

describe('placeBars', () => {
  const pattern = copyBars(candles, 0, 180);
  const pixels = [
    { x: 0, y: 0 },
    { x: 30, y: 0 },
  ];
  const place = (points: DrawingPoint[] = pattern?.points ?? []) =>
    placeBars(
      pattern?.bars ?? [],
      'highLow',
      points,
      pixels,
      (price) => -price,
    );

  it('lies exactly over the copied bars', () => {
    expect(place()).toEqual([
      { x: 0, from: -20, to: -10 },
      { x: 10, from: -30, to: -20 },
      { x: 20, from: -40, to: -30 },
      { x: 30, from: -50, to: -40 },
    ]);
  });

  it('turns upside down with its prices swapped', () => {
    expect(place(flipPoints(pattern?.points ?? []))[0]).toEqual({
      x: 0,
      from: -40,
      to: -50,
    });
  });
});

it('mirrors by swapping the times only', () => {
  expect(
    mirrorPoints([
      { time: 1, price: 9 },
      { time: 2, price: 5 },
    ]),
  ).toEqual([
    { time: 2, price: 9 },
    { time: 1, price: 5 },
  ]);
});

it('keeps the number of bars when moved over a gap', () => {
  // The market is closed between 120 and 1000.
  const times = [0, 60, 120, 1000, 1060, 1120];
  const moved = moveByBars(
    [
      { time: 60, price: 5 },
      { time: 1000, price: 1 },
    ],
    { time: 60, price: 5 },
    { time: 1060, price: 7 },
    times,
    60,
    false,
  );
  expect(moved).toEqual([
    { time: 1060, price: 7 },
    { time: 1180, price: 3 },
  ]);
});
