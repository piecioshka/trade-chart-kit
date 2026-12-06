import { describe, expect, it } from 'vitest';
import {
  channelLines,
  distanceToSegment,
  fibExtensionLevels,
  fibLevels,
  fractionalTime,
  markerPolygon,
  pitchforkLines,
  pointInPolygon,
  simplifyPath,
  logicalToTime,
  timeToLogical,
} from './geometry';

describe('timeToLogical', () => {
  const hour = 3600;
  const times = [0, hour, 2 * hour, 3 * hour];

  it('maps bar times to their index', () => {
    expect(timeToLogical(times, 2 * hour, hour)).toBe(2);
  });

  it('interpolates a time between bars, e.g. from a lower timeframe', () => {
    expect(timeToLogical(times, hour + 900, hour)).toBeCloseTo(1.25);
  });

  it('extrapolates past both ends by the bar length', () => {
    expect(timeToLogical(times, 5 * hour, hour)).toBe(5);
    expect(timeToLogical(times, -2 * hour, hour)).toBe(-2);
  });

  it('handles gaps between bars (a weekend)', () => {
    expect(timeToLogical([0, 100, 1000], 550, 100)).toBeCloseTo(1.5);
  });

  it('returns null without data', () => {
    expect(timeToLogical([], 0, 60)).toBeNull();
  });
});

describe('logicalToTime', () => {
  it('gives the bar back, also past both ends', () => {
    const times = [100, 200, 1000];
    for (const index of [-2, 0, 1, 2, 5]) {
      const time = logicalToTime(times, index, 100);
      expect(time).not.toBeNull();
      expect(timeToLogical(times, time ?? 0, 100)).toBe(index);
    }
  });

  it('skips hidden weekends on both sides of the bars', () => {
    // Monday 1970-01-05; the bar before it is Friday's last hour.
    const monday = 345_600;
    const friday = 172_800 - 3600;
    expect(logicalToTime([monday], -1, 3600, true)).toBe(friday);
    expect(timeToLogical([monday], friday, 3600, true)).toBe(-1);
    expect(logicalToTime([monday], -1, 3600, false)).toBe(monday - 3600);
  });

  it('returns null without data', () => {
    expect(logicalToTime([], 0, 60)).toBeNull();
  });
});

describe('hit geometry', () => {
  it('measures the distance to a segment, clamped to its ends', () => {
    const a = { x: 0, y: 0 };
    const b = { x: 10, y: 0 };
    expect(distanceToSegment({ x: 5, y: 3 }, a, b)).toBe(3);
    expect(distanceToSegment({ x: 14, y: 3 }, a, b)).toBe(5);
  });

  it('tells inside from outside of a polygon', () => {
    const square = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 10 },
      { x: 0, y: 10 },
    ];
    expect(pointInPolygon({ x: 5, y: 5 }, square)).toBe(true);
    expect(pointInPolygon({ x: 15, y: 5 }, square)).toBe(false);
  });

  it('puts the down marker above its tip and the up marker below', () => {
    const tip = { x: 0, y: 100 };
    const down = markerPolygon(tip, 1).map((point) => point.y);
    const up = markerPolygon(tip, -1).map((point) => point.y);
    expect(Math.max(...down)).toBe(100);
    expect(Math.min(...up)).toBe(100);
  });
});

describe('channelLines', () => {
  it('draws the parallel line through the third point', () => {
    const { parallel, middle } = channelLines(
      { x: 0, y: 0 },
      { x: 10, y: 10 },
      { x: 5, y: 25 },
    );
    expect(parallel[0]).toEqual({ x: 0, y: 20 });
    expect(parallel[1]).toEqual({ x: 10, y: 30 });
    expect(middle[0]).toEqual({ x: 0, y: 10 });
  });
});

describe('fibLevels', () => {
  it('puts level 1 on the first point and level 0 on the second', () => {
    const levels = fibLevels(100, 200);
    expect(levels.find((level) => level.level === 1)?.price).toBe(100);
    expect(levels.find((level) => level.level === 0)?.price).toBe(200);
    expect(levels.find((level) => level.level === 0.5)?.price).toBe(150);
  });
});

describe('fibExtensionLevels', () => {
  const levels = fibExtensionLevels(10, 20, 15);
  const at = (level: number) => levels.find((item) => item.level === level);

  it('projects the first swing from the third point', () => {
    expect(at(1)?.price).toBe(25);
    expect(at(0)?.price).toBe(15);
    expect(at(1.618)?.price).toBeCloseTo(31.18);
  });

  it('lists the eleven levels in order', () => {
    expect(levels.map((item) => item.level)).toEqual([
      0, 0.236, 0.382, 0.5, 0.618, 0.786, 1, 1.618, 2.618, 3.618, 4.236,
    ]);
  });

  it('runs downwards when the first swing falls', () => {
    expect(
      fibExtensionLevels(20, 10, 15).find((item) => item.level === 1)?.price,
    ).toBe(5);
  });
});

describe('pitchforkLines', () => {
  it('runs the median from a through the middle of b and c', () => {
    const lines = pitchforkLines(
      { x: 0, y: 10 },
      { x: 10, y: 0 },
      { x: 10, y: 20 },
      100,
    );
    expect(lines.median).toEqual([
      { x: 0, y: 10 },
      { x: 100, y: 10 },
    ]);
  });

  it('draws parallels through b and c to the right edge', () => {
    const lines = pitchforkLines(
      { x: 0, y: 10 },
      { x: 10, y: 0 },
      { x: 10, y: 20 },
      100,
    );
    expect(lines.first).toEqual([
      { x: 10, y: 0 },
      { x: 100, y: 0 },
    ]);
    expect(lines.second).toEqual([
      { x: 10, y: 20 },
      { x: 100, y: 20 },
    ]);
  });

  it('keeps the slope of a tilted median', () => {
    const lines = pitchforkLines(
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 20 },
      100,
    );
    expect(lines.median[1]).toEqual({ x: 100, y: 100 });
    expect(lines.first[1]).toEqual({ x: 100, y: 90 });
  });
});

describe('simplifyPath', () => {
  it('reduces a straight line to its ends', () => {
    const line = Array.from({ length: 50 }, (_, index) => ({
      x: index,
      y: index * 2,
    }));
    expect(simplifyPath(line, 1.5)).toEqual([line[0], line[49]]);
  });

  it('keeps a corner that sticks out more than the tolerance', () => {
    const points = [
      { x: 0, y: 0 },
      { x: 5, y: 0 },
      { x: 10, y: 10 },
    ];
    expect(simplifyPath(points, 1.5)).toEqual(points);
  });

  it('drops a wobble inside the tolerance', () => {
    const points = [
      { x: 0, y: 0 },
      { x: 5, y: 1 },
      { x: 10, y: 0 },
    ];
    expect(simplifyPath(points, 1.5)).toHaveLength(2);
  });

  it('returns short paths as they are', () => {
    expect(simplifyPath([{ x: 1, y: 1 }], 1.5)).toEqual([{ x: 1, y: 1 }]);
  });
});

describe('fractionalTime', () => {
  const hour = 3600;
  const times = [0, hour, 2 * hour];

  it('lands between the opens of two bars', () => {
    expect(fractionalTime(times, 1.25, hour)).toBe(1.25 * hour);
  });

  it('is the inverse of timeToLogical, also past the newest bar', () => {
    const time = fractionalTime(times, 4.5, hour);
    expect(time).toBe(4.5 * hour);
    expect(timeToLogical(times, time ?? 0, hour)).toBeCloseTo(4.5);
  });

  it('extrapolates before the first bar', () => {
    expect(fractionalTime(times, -1.5, hour)).toBe(-1.5 * hour);
  });
});

describe('monthly bars', () => {
  const MONTH = 2_629_746;
  const at = (month: number, day = 1) => Date.UTC(2026, month - 1, day) / 1000;
  const times = [at(1), at(2), at(3)];

  it('places a time inside a month by its share of that month', () => {
    // January has 31 days, so the 16th at noon is half way to February.
    expect(timeToLogical(times, Date.UTC(2026, 0, 16, 12) / 1000, MONTH)).toBe(
      0.5,
    );
  });

  it('extrapolates by calendar months on both sides', () => {
    expect(timeToLogical(times, at(5), MONTH)).toBe(4);
    expect(timeToLogical(times, Date.UTC(2025, 11, 1) / 1000, MONTH)).toBe(-1);
    expect(logicalToTime(times, 5, MONTH)).toBe(Date.UTC(2026, 5, 1) / 1000);
    expect(logicalToTime(times, -1, MONTH)).toBe(Date.UTC(2025, 11, 1) / 1000);
  });

  it('turns a fractional index back into a time', () => {
    expect(fractionalTime(times, 0.5, MONTH)).toBe(at(1) + (at(2) - at(1)) / 2);
    expect(fractionalTime(times, 3.5, MONTH)).toBe(at(4) + (at(5) - at(4)) / 2);
  });
});
