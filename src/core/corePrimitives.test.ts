import { describe, expect, it } from 'vitest';
import { sessionBreakIndexes } from '../time/sessionBreaks';
import { withoutWeekends } from '../time/weekends';
import { CHART_PALETTES } from '../palette';
import { DEFAULT_DISPLAY } from '../types';
import { clockParts, skipsWeekends, weekendFill } from './corePrimitives';

const STEP = 3600;
// Friday 2026-12-04 12:00 UTC to Monday 2026-12-07 12:00 UTC, hourly.
const FROM = Date.UTC(2026, 11, 4, 12) / 1000;
const hours = Array.from({ length: 73 }, (_, index) => FROM + index * STEP);
// The host drops the weekend bars, as a session-only host does.
const weekdays = withoutWeekends(
  hours.map((time) => ({ time })),
  STEP,
).map(({ time }) => time);
// Tokyo is 9 hours ahead: the UTC Friday evening bars are a local Saturday.
const ZONE = 'Asia/Tokyo';
const localSaturday = (time: number) =>
  new Date((time + 9 * STEP) * 1000).getUTCDay() === 6;

const breaksOn = (skipWeekends: boolean) => {
  const { breaks } = clockParts({
    candles: weekdays.map((time) => ({
      time,
      open: 1,
      high: 1,
      low: 1,
      close: 1,
      volume: 0,
    })),
    timeframeSeconds: STEP,
    timeZone: ZONE,
    skipWeekends,
  });
  return sessionBreakIndexes(
    breaks.times,
    breaks.barSeconds,
    breaks.timeZone,
    breaks.skipWeekends,
  ).map((index) => weekdays[index] ?? 0);
};

describe('skipsWeekends', () => {
  it('skips only with the off-session bars hidden, below weekly bars', () => {
    expect(skipsWeekends(true, STEP)).toBe(false);
    expect(skipsWeekends(false, STEP)).toBe(true);
    expect(skipsWeekends(false, 86_400)).toBe(true);
    expect(skipsWeekends(false, 7 * 86_400)).toBe(false);
  });
});

describe('clockParts', () => {
  it('puts no session break on a Saturday when the weekends are hidden', () => {
    expect(breaksOn(false).some(localSaturday)).toBe(true);
    expect(breaksOn(true).some(localSaturday)).toBe(false);
  });

  it('passes the skip to the time labels and shades no weekend', () => {
    const parts = clockParts({
      candles: [],
      timeframeSeconds: STEP,
      timeZone: ZONE,
      skipWeekends: true,
    });
    expect(parts.labels.skipWeekends).toBe(true);
    expect(parts.shaded).toEqual([]);
  });
});

describe('weekendFill', () => {
  it('shades the stock palettes at 8%, not solid', () => {
    expect(weekendFill(CHART_PALETTES.light, DEFAULT_DISPLAY)).toBe(
      'rgba(41, 98, 255, 0.08)',
    );
    expect(weekendFill(CHART_PALETTES.dark, DEFAULT_DISPLAY)).toBe(
      'rgba(41, 98, 255, 0.08)',
    );
  });

  it('takes the opacity from the display', () => {
    const palette = { ...CHART_PALETTES.dark, weekend: '#ff0000' };
    expect(
      weekendFill(palette, { ...DEFAULT_DISPLAY, weekendOpacity: 25 }),
    ).toBe('rgba(255, 0, 0, 0.25)');
  });
});
