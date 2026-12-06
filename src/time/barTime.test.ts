import { describe, expect, it } from 'vitest';
import {
  barsAfter,
  barStart,
  hidesWeekends,
  nextBarStart,
  timeAfter,
} from './barTime';

describe('barStart', () => {
  it('cuts intraday and daily bars on round multiples', () => {
    expect(barStart(3_725, 3_600)).toBe(3_600);
    expect(barStart(90_000, 86_400)).toBe(86_400);
  });

  it('starts weekly bars on Monday 00:00 UTC', () => {
    // 2026-11-18 (Wednesday) 12:00 UTC falls in the week of 2026-11-16.
    const wednesday = Date.UTC(2026, 10, 18, 12) / 1000;
    expect(barStart(wednesday, 604_800)).toBe(Date.UTC(2026, 10, 16) / 1000);
    const monday = Date.UTC(2026, 10, 16) / 1000;
    expect(barStart(monday, 604_800)).toBe(monday);
  });
});

describe('timeAfter and barsAfter', () => {
  const HOUR = 3_600;
  const DAY = 24 * HOUR;
  // 2026-12-04 is a Friday.
  const friday = Date.UTC(2026, 11, 4) / 1000;
  const monday = friday + 3 * DAY;

  it('count every day by default', () => {
    expect(timeAfter(friday, 1, DAY, false)).toBe(friday + DAY);
    expect(barsAfter(friday, monday, DAY, false)).toBe(3);
  });

  it('go from Friday to Monday without weekends', () => {
    expect(timeAfter(friday, 1, DAY, true)).toBe(monday);
    expect(timeAfter(friday, 6, DAY, true)).toBe(monday + 7 * DAY);
    expect(timeAfter(friday + 23 * HOUR, 1, HOUR, true)).toBe(monday);
    expect(barsAfter(friday, monday, DAY, true)).toBe(1);
    expect(barsAfter(friday, monday + 7 * DAY, DAY, true)).toBe(6);
  });
});

describe('months', () => {
  const MONTH = 2_629_746;
  const at = (year: number, month: number, day = 1, hour = 0) =>
    Date.UTC(year, month - 1, day, hour) / 1000;

  it('cuts a month bar on the first of the month', () => {
    expect(barStart(at(2026, 2, 15), MONTH)).toBe(at(2026, 2));
    expect(barStart(at(2026, 2), MONTH)).toBe(at(2026, 2));
    expect(barStart(at(2026, 12, 31, 23), MONTH)).toBe(at(2026, 12));
  });

  it('counts a bar of several months from the epoch', () => {
    expect(barStart(at(2026, 2, 15), 3 * MONTH)).toBe(at(2026, 1));
    expect(barStart(at(2026, 5, 15), 3 * MONTH)).toBe(at(2026, 4));
  });

  it('knows where the next bar opens', () => {
    expect(nextBarStart(at(2026, 2, 15), MONTH)).toBe(at(2026, 3));
    expect(nextBarStart(at(2026, 12), MONTH)).toBe(at(2027, 1));
    expect(nextBarStart(at(2026, 11, 20), 3 * MONTH)).toBe(at(2027, 1));
    expect(nextBarStart(3_725, 3_600)).toBe(7_200);
    expect(nextBarStart(7_200, 3_600)).toBe(10_800);
  });

  it('moves by calendar months', () => {
    expect(timeAfter(at(2026, 1), 1, MONTH, false)).toBe(at(2026, 2));
    expect(timeAfter(at(2026, 2), 12, MONTH, false)).toBe(at(2027, 2));
    expect(timeAfter(at(2026, 2), -1, MONTH, false)).toBe(at(2026, 1));
    expect(timeAfter(at(2026, 2), 0.5, MONTH, false)).toBe(
      at(2026, 2) + (at(2026, 3) - at(2026, 2)) / 2,
    );
    expect(timeAfter(at(2026, 1), 2, 2 * MONTH, false)).toBe(at(2026, 5));
  });

  it('counts calendar months between times', () => {
    expect(barsAfter(at(2026, 1), at(2026, 2), MONTH, false)).toBe(1);
    expect(barsAfter(at(2026, 1), at(2026, 1, 16, 12), MONTH, false)).toBe(0.5);
    expect(barsAfter(at(2026, 3), at(2026, 1), MONTH, false)).toBe(-2);
    expect(barsAfter(at(2026, 1), at(2026, 5), 2 * MONTH, false)).toBe(2);
  });
});

describe('bars of several days and weeks', () => {
  it('counts days from the epoch', () => {
    expect(barStart(5 * 86_400 + 100, 2 * 86_400)).toBe(4 * 86_400);
    expect(nextBarStart(5 * 86_400 + 100, 2 * 86_400)).toBe(6 * 86_400);
  });

  it('counts weeks from a Monday', () => {
    const wednesday = Date.UTC(2026, 10, 18, 12) / 1000;
    const start = barStart(wednesday, 2 * 604_800);
    expect(new Date(start * 1000).getUTCDay()).toBe(1);
    expect(start).toBeLessThanOrEqual(wednesday);
    expect(wednesday - start).toBeLessThan(2 * 604_800);
    expect(nextBarStart(wednesday, 2 * 604_800)).toBe(start + 2 * 604_800);
  });

  it('shows weekends only on bars up to a day', () => {
    expect(hidesWeekends(45 * 60)).toBe(true);
    expect(hidesWeekends(86_400)).toBe(true);
    expect(hidesWeekends(2 * 86_400)).toBe(false);
    expect(hidesWeekends(604_800)).toBe(false);
  });
});
