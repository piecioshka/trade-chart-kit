import { type Px } from './geometry';
import type { ChartDrawing, TextAlign } from './model';
/** Distance of left or right aligned text from the end of its line. */
export declare const LINE_TEXT_INSET = 8;
/** The straight piece of a line its text runs along, read from `from` to `to`. */
export interface TextRun {
    from: Px;
    to: Px;
    align: TextAlign;
}
/** Where the text of a line goes; null when the line has no place for one. */
export declare function lineTextRun({ kind, style }: Pick<ChartDrawing, 'kind' | 'style'>, points: readonly Px[], { width, height }: {
    width: number;
    height: number;
}): TextRun | null;
/** Distance from the start of the run to the text; centered when it does not fit. */
export declare function textStart({ from, to, align }: TextRun, textWidth: number, inset: number): number;
