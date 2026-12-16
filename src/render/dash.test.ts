import { describe, expect, it } from 'vitest';
import { applyDash, dashPattern } from './dash';

describe('dashPattern', () => {
  it('leaves a solid line without a pattern', () => {
    expect(dashPattern('solid', 2)).toEqual([]);
  });

  it('draws long dashes and single dots set far apart, scaled by the width', () => {
    expect(dashPattern('dashed', 1)).toEqual([6, 6]);
    expect(dashPattern('dotted', 1)).toEqual([1, 4]);
    expect(dashPattern('dashed', 3)).toEqual([18, 18]);
    expect(dashPattern('dotted', 3)).toEqual([3, 12]);
  });
});

describe('applyDash', () => {
  const context = (): {
    dash: number[];
    lineCap: CanvasLineCap;
    setLineDash(dash: Iterable<number>): void;
  } => ({
    dash: [],
    lineCap: 'square',
    setLineDash(dash) {
      this.dash = [...dash];
    },
  });

  it('rounds only the ends of a solid line: round ends would fill the gaps', () => {
    const solid = context();
    applyDash(solid, 'solid', 2);
    expect(solid).toMatchObject({ dash: [], lineCap: 'round' });

    const dotted = context();
    applyDash(dotted, 'dotted', 2);
    expect(dotted).toMatchObject({ dash: [2, 8], lineCap: 'butt' });
  });
});
