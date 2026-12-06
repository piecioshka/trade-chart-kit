import { describe, expect, it } from 'vitest';
import { timeTicks } from './timeTicks';

const DAY = 86_400;
const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const at = (iso: string) => Date.parse(`${iso}Z`) / 1000;

/** Labels over bars from `start`, with `ahead` empty bars right of the newest. */
const labels = (start: string, barSeconds: number, bars: number, ahead = 0) =>
  timeTicks({
    times: Array.from({ length: bars }, (_, i) => at(start) + i * barSeconds),
    from: 0,
    to: bars - 1 + ahead,
    barSeconds,
    skipWeekends: false,
    timeZone: 'UTC',
    months,
    fits: 20,
  }).map(({ text }) => text);

describe('timeTicks', () => {
  it('shows every other month and the years on daily bars', () => {
    expect(labels('2024-10-20T00:00', DAY, 800)).toEqual(
      'Nov 2025 Mar May Jul Sep Nov 2026 Mar May Jul Sep Nov'.split(' '),
    );
  });

  it('shows days and months on hourly bars', () => {
    const texts = labels('2026-10-28T00:00', 3600, 600);
    expect(texts).toContain('Nov');
    expect(texts).toContain('11');
    expect(texts.length).toBeGreaterThanOrEqual(10);
  });

  it('shows hours and the day on minute bars, also right of the newest', () => {
    expect(labels('2026-12-03T21:30', 60, 400, 260)).toEqual(
      '22:00 23:00 4 01:00 02:00 03:00 04:00 05:00 06:00 07:00 08:00'.split(
        ' ',
      ),
    );
  });

  it('has nothing to label without bars', () => {
    expect(labels('2026-12-03T21:30', 60, 0)).toEqual([]);
  });
});
