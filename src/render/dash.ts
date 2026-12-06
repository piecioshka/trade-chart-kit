import type { LineDash } from '../types';

/** Canvas dash pattern of a line style at a line width. */
export function dashPattern(dash: LineDash, width: number): number[] {
  if (dash === 'dashed') return [width * 4, width * 3];
  if (dash === 'dotted') return [0.01, width * 2.5];
  return [];
}
