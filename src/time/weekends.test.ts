import { describe, expect, it } from 'vitest';
import { isWeekend, weekendRuns, withoutWeekends } from './weekends';

const HOUR = 3600;
const DAY = 24 * HOUR;
/** 1970-01-03 was a Saturday. */
const SATURDAY = 2 * DAY;

describe('isWeekend', () => {
  it('covers Saturday and Sunday in UTC', () => {
    expect(isWeekend(SATURDAY - 1)).toBe(false);
    expect(isWeekend(SATURDAY)).toBe(true);
    expect(isWeekend(SATURDAY + 2 * DAY - 1)).toBe(true);
    expect(isWeekend(SATURDAY + 2 * DAY)).toBe(false);
  });
});

describe('withoutWeekends', () => {
  const bars = [1, 2, 3, 4].map((day) => ({ time: day * DAY }));

  it('drops Saturday and Sunday bars', () => {
    expect(withoutWeekends(bars, DAY)).toEqual([
      { time: DAY },
      { time: 4 * DAY },
    ]);
  });

  it('keeps every weekly bar', () => {
    expect(withoutWeekends(bars, 7 * DAY)).toEqual(bars);
  });
});

describe('weekendRuns', () => {
  it('groups consecutive weekend bars on intraday charts', () => {
    const times = [-1, 0, 1, 47, 48].map((hour) => SATURDAY + hour * HOUR);
    expect(weekendRuns(times, HOUR, 'UTC')).toEqual([[1, 3]]);
  });

  it('marks Saturdays and Sundays on the daily chart', () => {
    const times = [1, 2, 3, 4, 9, 10].map((day) => day * DAY);
    expect(weekendRuns(times, DAY, 'UTC')).toEqual([
      [1, 2],
      [4, 5],
    ]);
  });

  it('has none on the weekly chart', () => {
    expect(weekendRuns([SATURDAY], 7 * DAY, 'UTC')).toEqual([]);
  });
});
