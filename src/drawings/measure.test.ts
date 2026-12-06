import { describe, expect, it } from 'vitest';
import { formatDuration, measureStats, measureLines } from './measure';

describe('measureLines', () => {
  const stats = { change: -2, percent: -1, bars: -12, seconds: -43_200 };
  const price = (value: number) => value.toFixed(2);

  it('words the bars in the language of the app', () => {
    expect(measureLines(stats, price, '{count} bars')).toEqual([
      '-2.00 (-1.00%)',
      '12 bars, 12h',
    ]);
    expect(measureLines(stats, price, 'Świece: {count}')[1]).toBe(
      'Świece: 12, 12h',
    );
  });
});

describe('measureStats', () => {
  it('measures 100 to 110 as 10 and 10 %', () => {
    const stats = measureStats(
      { time: 0, price: 100 },
      { time: 3600, price: 110 },
      5,
    );
    expect(stats).toEqual({ change: 10, percent: 10, bars: 5, seconds: 3600 });
  });

  it('is negative going down', () => {
    const stats = measureStats(
      { time: 0, price: 100 },
      { time: 60, price: 90 },
      1,
    );
    expect(stats.change).toBe(-10);
    expect(stats.percent).toBe(-10);
  });

  it('never divides by a zero price', () => {
    const stats = measureStats(
      { time: 0, price: 0 },
      { time: 60, price: 1 },
      1,
    );
    expect(stats.percent).toBe(0);
  });
});

describe('formatDuration', () => {
  it('names the two largest units', () => {
    expect(formatDuration(45 * 60)).toBe('45m');
    expect(formatDuration(5 * 3600)).toBe('5h');
    expect(formatDuration(26 * 3600)).toBe('1d 2h');
    expect(formatDuration(0)).toBe('0m');
    expect(formatDuration(-3600)).toBe('1h');
  });
});
