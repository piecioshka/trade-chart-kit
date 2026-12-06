import type { LineDash } from '../types';
export type DrawingKind = 'hline'
/** A horizontal line from its point to the right. */
 | 'hray' | 'vline' | 'trend' | 'circle' | 'rectangle' | 'triangle' | 'path' | 'channel' | 'arrow' | 'arrowUp' | 'arrowDown' | 'text' | 'fib'
/** The first swing a to b projected from c. */
 | 'fibExtension'
/** Median line from a through the middle of b and c, with parallels through b and c. */
 | 'pitchfork'
/** Freehand stroke drawn with the button held. */
 | 'brush'
/** A copy of a range of bars, to lay over another part of the chart. */
 | 'barsPattern'
/** Price change, bars and time between two points. */
 | 'measure'
/** Entry, target and stop, placed with one click. */
 | 'long' | 'short';
export type { LineDash };
/** Where the text of a line sits along it. */
export type TextAlign = 'left' | 'center' | 'right';
/** Where the text of a line sits across it. */
export type TextPosition = 'above' | 'on' | 'below';
export declare const TEXT_ALIGNS: readonly TextAlign[];
export declare const TEXT_POSITIONS: readonly TextPosition[];
/** How a bars pattern draws its bars: as bars between two prices or as one line. */
export type BarsMode = 'highLow' | 'openClose' | 'open' | 'high' | 'low' | 'close' | 'middle';
export declare const BARS_MODES: readonly BarsMode[];
export interface PatternBar {
    open: number;
    high: number;
    low: number;
    close: number;
}
export interface DrawingPoint {
    time: number;
    price: number;
}
export interface DrawingStyle {
    color: string;
    /** Opacity of lines, markers and text, in percent. */
    opacity: number;
    width: number;
    dash: LineDash;
    fill: boolean;
    /** Background of area shapes; `null` uses the line color. */
    fillColor: string | null;
    fillOpacity: number;
    fontSize: number;
    /** Text of a line: `null` uses the line color. */
    textColor: string | null;
    bold: boolean;
    italic: boolean;
    textAlign: TextAlign;
    textPosition: TextPosition;
    barsMode: BarsMode;
}
/** A drawing as the chart draws it; a host keeps its own fields next to these. */
export interface ChartDrawing {
    id: string;
    kind: DrawingKind;
    points: DrawingPoint[];
    style: DrawingStyle;
    text: string;
    /** The copied bars of a bars pattern; other kinds have none. */
    bars?: PatternBar[];
    /** Neither moves, reshapes nor goes with the Delete key. */
    locked?: boolean;
}
export interface KindSpec {
    /** Clicks needed to finish; `null` keeps adding points until the drawing is finished. */
    points: number | null;
    /** Clicks that place it when that is fewer than its stored points. */
    clicks?: number;
    /** Width and dash apply (markers and text only have a color). */
    stroke: boolean;
    /** The shape has an area that can be filled. */
    fill: boolean;
    text: boolean;
}
export declare const KIND_SPECS: Record<DrawingKind, KindSpec>;
/** Kinds that draw in their own green and red; they have no color to pick. */
export declare const OWN_COLOR_KINDS: readonly DrawingKind[];
/** Kinds the color of the drawing settings does not change when they are made. */
export declare const FIXED_COLOR_KINDS: readonly DrawingKind[];
export declare const DRAWING_KINDS: DrawingKind[];
export declare const LINE_DASHES: readonly LineDash[];
export declare const LINE_WIDTHS: readonly number[];
export declare const FONT_SIZES: readonly number[];
export declare const FIB_LEVELS: readonly number[];
/** Levels of the Fibonacci extension, as multiples of the first swing. */
export declare const FIB_EXTENSION_LEVELS: readonly number[];
/** A brush stroke is simplified to this many pixels of tolerance. */
export declare const BRUSH_TOLERANCE = 1.5;
/** Minimum number of points a finished path needs. */
export declare const PATH_MIN_POINTS = 2;
export declare function isDrawingKind(value: unknown): value is DrawingKind;
/** Lines that can carry a text along them. */
export declare function hasLineText(kind: DrawingKind): boolean;
export declare function defaultStyle(kind: DrawingKind): DrawingStyle;
/** Which point's time and which point's price a dragged handle changes. */
export interface DragHandle {
    time: number | null;
    price: number | null;
}
/**
 * Points of a drawing dragged from `start` to `current`: only what a dragged
 * handle changes, every point by the same time and price offset otherwise.
 */
export declare function dragPoints(original: readonly DrawingPoint[], handle: DragHandle | null, start: DrawingPoint, current: DrawingPoint): DrawingPoint[];
