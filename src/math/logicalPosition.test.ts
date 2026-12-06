import { describe, expect, it } from 'vitest';
import { logicalToX, xToLogical } from './logicalPosition';

/** A time scale as lightweight-charts has it: whole bars only, 0 px for a fraction. */
const scale = {
  logicalToCoordinate: (logical: number) =>
    logical % 1 === 0 ? 30 + logical * 60 : 0,
  coordinateToLogical: (x: number) => Math.ceil((x - 30) / 60),
};

describe('places between two bars', () => {
  it('puts a fraction of a bar between its neighbors', () => {
    expect(logicalToX(scale, 2)).toBe(150);
    expect(logicalToX(scale, 2.25)).toBe(165);
    expect(logicalToX(scale, -0.5)).toBe(0);
    expect(logicalToX(scale, -1.5)).toBe(-60);
  });

  it('reads the fraction back from a pixel', () => {
    expect(xToLogical(scale, 150)).toBe(2);
    expect(xToLogical(scale, 165)).toBe(2.25);
    for (const x of [-71, 3, 44, 89, 200])
      expect(logicalToX(scale, xToLogical(scale, x) ?? NaN)).toBeCloseTo(x);
  });

  it('has no place on an empty chart', () => {
    const empty = {
      logicalToCoordinate: () => null,
      coordinateToLogical: () => null,
    };
    expect(logicalToX(empty, 1.5)).toBeNull();
    expect(xToLogical(empty, 10)).toBeNull();
  });
});
