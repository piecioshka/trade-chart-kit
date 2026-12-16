import type { LineDash } from '../types';

/**
 * Canvas dash pattern of a line style at a line width, for lines with butt ends. The same as
 * the chart library's own `LargeDashed` and `SparseDotted` (see `LINE_STYLES`), so a line looks
 * the same whoever draws it.
 */
export function dashPattern(dash: LineDash, width: number): number[] {
  if (dash === 'dashed') return [width * 6, width * 6];
  if (dash === 'dotted') return [width, width * 4];
  return [];
}

/** Sets the dash of the next strokes. Round ends only on a solid line: they would fill the gaps. */
export function applyDash(
  context: Pick<CanvasRenderingContext2D, 'setLineDash'> & {
    lineCap: CanvasLineCap;
  },
  dash: LineDash,
  width: number,
): void {
  context.setLineDash(dashPattern(dash, width));
  context.lineCap = dash === 'solid' ? 'round' : 'butt';
}
