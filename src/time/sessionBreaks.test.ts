import { describe, expect, it } from 'vitest';
import { sessionBreakIndexes } from './sessionBreaks';

const HOUR = 3600;
const DAY = 24 * HOUR;

describe('sessionBreakIndexes', () => {
  it('breaks at midnight of the time zone, also after the clocks change', () => {
    const hours = (from: string, count: number) =>
      Array.from(
        { length: count },
        (_, index) => Date.parse(from) / 1000 + index * HOUR,
      );
    // Winter: midnight is 23:00 UTC.
    expect(
      sessionBreakIndexes(
        hours('2026-12-01T20:00:00Z', 6),
        HOUR,
        'Europe/Warsaw',
      ),
    ).toEqual([3]);
    // The clocks go back on 2026-10-25: from 22:00 to 23:00 UTC.
    expect(
      sessionBreakIndexes(
        hours('2026-10-24T20:00:00Z', 30),
        HOUR,
        'Europe/Warsaw',
      ),
    ).toEqual([2, 27]);
  });

  it('gives exactly one break per local day across the clock change', () => {
    const start = Date.UTC(2026, 9, 24) / 1000;
    const times = Array.from(
      { length: 72 },
      (_, index) => start + index * HOUR,
    );
    // Local midnights 25th, 26th and 27th (first index is 2026-10-24 00:00 UTC).
    expect(sessionBreakIndexes(times, HOUR, 'Europe/Warsaw')).toEqual([
      22, 47, 71,
    ]);
  });

  it('gives the rest of a hidden weekend no break of its own', () => {
    // Friday 22:00 and 23:00 UTC (Saturday in Warsaw), then Monday.
    const times = [
      '2026-12-04T22:00:00Z',
      '2026-12-04T23:00:00Z',
      '2026-12-07T00:00:00Z',
    ].map((time) => Date.parse(time) / 1000);
    expect(sessionBreakIndexes(times, HOUR, 'Europe/Warsaw', true)).toEqual([
      2,
    ]);
  });

  it('breaks intraday charts at the start of each UTC day', () => {
    const times = [22, 23, 24, 25, 47, 48].map((hour) => hour * HOUR);
    expect(sessionBreakIndexes(times, HOUR, 'UTC')).toEqual([2, 5]);
  });

  it('has no breaks on daily and longer charts', () => {
    const times = [2, 3, 4, 5, 6].map((day) => day * DAY);
    expect(sessionBreakIndexes(times, DAY, 'UTC')).toEqual([]);
    expect(sessionBreakIndexes([0, 7 * DAY], 7 * DAY, 'UTC')).toEqual([]);
  });
});
