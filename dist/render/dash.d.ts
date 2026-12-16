import type { LineDash } from '../types';
/**
 * Canvas dash pattern of a line style at a line width, for lines with butt ends. The same as
 * the chart library's own `LargeDashed` and `SparseDotted` (see `LINE_STYLES`), so a line looks
 * the same whoever draws it.
 */
export declare function dashPattern(dash: LineDash, width: number): number[];
/** Sets the dash of the next strokes. Round ends only on a solid line: they would fill the gaps. */
export declare function applyDash(context: Pick<CanvasRenderingContext2D, 'setLineDash'> & {
    lineCap: CanvasLineCap;
}, dash: LineDash, width: number): void;
