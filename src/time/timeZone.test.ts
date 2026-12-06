import { describe, expect, it } from 'vitest';
import { formatDateTime, localDayStart, zoneOffsetSeconds } from './timeZone';

const at = (...parts: [number, number, number, number?, number?]) =>
  Date.UTC(...parts) / 1000;

describe('zoneOffsetSeconds', () => {
  it('follows daylight saving time', () => {
    expect(zoneOffsetSeconds(at(2026, 9, 24, 12), 'Europe/Warsaw')).toBe(7200);
    expect(zoneOffsetSeconds(at(2026, 9, 26, 12), 'Europe/Warsaw')).toBe(3600);
  });

  it('is zero in UTC', () => {
    expect(zoneOffsetSeconds(at(2026, 9, 24, 12), 'UTC')).toBe(0);
  });
});

describe('localDayStart', () => {
  it('gives the UTC second of local midnight', () => {
    expect(localDayStart(at(2026, 9, 25, 12), 'Europe/Warsaw')).toBe(
      at(2026, 9, 24, 22),
    );
  });

  it('handles the day the clocks go back', () => {
    expect(localDayStart(at(2026, 9, 26, 12), 'Europe/Warsaw')).toBe(
      at(2026, 9, 25, 23),
    );
  });

  it('keeps the first half hour after midnight on the previous start', () => {
    expect(localDayStart(at(2026, 9, 25, 0, 30), 'Europe/Warsaw')).toBe(
      at(2026, 9, 24, 22),
    );
  });
});

describe('formatDateTime', () => {
  it('writes ISO date and 24 h time in the zone', () => {
    expect(formatDateTime(at(2026, 11, 6, 9, 5), 'Europe/Warsaw')).toBe(
      '2026-12-06 10:05',
    );
    expect(formatDateTime(at(2026, 11, 6, 9, 5), 'UTC')).toBe(
      '2026-12-06 09:05',
    );
  });
});
