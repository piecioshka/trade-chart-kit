import type { LineDash } from '../types';

export type DrawingKind =
  | 'hline'
  /** A horizontal line from its point to the right. */
  | 'hray'
  | 'vline'
  | 'trend'
  | 'circle'
  | 'rectangle'
  | 'triangle'
  | 'path'
  | 'channel'
  | 'arrow'
  | 'arrowUp'
  | 'arrowDown'
  | 'text'
  | 'fib'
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
  | 'long'
  | 'short';

export type { LineDash };

/** Where the text of a line sits along it. */
export type TextAlign = 'left' | 'center' | 'right';
/** Where the text of a line sits across it. */
export type TextPosition = 'above' | 'on' | 'below';

export const TEXT_ALIGNS: readonly TextAlign[] = ['left', 'center', 'right'];
export const TEXT_POSITIONS: readonly TextPosition[] = ['above', 'on', 'below'];

/** How a bars pattern draws its bars: as bars between two prices or as one line. */
export type BarsMode =
  'highLow' | 'openClose' | 'open' | 'high' | 'low' | 'close' | 'middle';

export const BARS_MODES: readonly BarsMode[] = [
  'highLow',
  'openClose',
  'open',
  'high',
  'low',
  'close',
  'middle',
];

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

export const KIND_SPECS: Record<DrawingKind, KindSpec> = {
  hline: { points: 1, stroke: true, fill: false, text: true },
  hray: { points: 1, stroke: true, fill: false, text: true },
  vline: { points: 1, stroke: true, fill: false, text: true },
  trend: { points: 2, stroke: true, fill: false, text: true },
  circle: { points: 2, stroke: true, fill: true, text: false },
  rectangle: { points: 2, stroke: true, fill: true, text: false },
  triangle: { points: 3, stroke: true, fill: true, text: false },
  path: { points: null, stroke: true, fill: false, text: true },
  channel: { points: 3, stroke: true, fill: true, text: true },
  arrow: { points: 2, stroke: true, fill: false, text: true },
  arrowUp: { points: 1, stroke: false, fill: false, text: false },
  arrowDown: { points: 1, stroke: false, fill: false, text: false },
  text: { points: 1, stroke: false, fill: false, text: true },
  fib: { points: 2, stroke: true, fill: true, text: false },
  fibExtension: { points: 3, stroke: true, fill: true, text: false },
  pitchfork: { points: 3, stroke: true, fill: true, text: false },
  brush: { points: null, stroke: true, fill: false, text: false },
  barsPattern: { points: 2, stroke: false, fill: false, text: false },
  measure: { points: 2, stroke: false, fill: false, text: false },
  long: { points: 3, clicks: 1, stroke: false, fill: false, text: false },
  short: { points: 3, clicks: 1, stroke: false, fill: false, text: false },
};

/** Kinds that draw in their own green and red; they have no color to pick. */
export const OWN_COLOR_KINDS: readonly DrawingKind[] = [
  'measure',
  'long',
  'short',
];

/** Kinds the color of the drawing settings does not change when they are made. */
export const FIXED_COLOR_KINDS: readonly DrawingKind[] = [
  'arrowUp',
  'arrowDown',
  ...OWN_COLOR_KINDS,
];

export const DRAWING_KINDS = Object.keys(KIND_SPECS).filter(isDrawingKind);

export const LINE_DASHES: readonly LineDash[] = ['solid', 'dashed', 'dotted'];
export const LINE_WIDTHS: readonly number[] = [1, 2, 3, 4];
export const FONT_SIZES: readonly number[] = [12, 14, 16, 20, 24, 28];
export const FIB_LEVELS: readonly number[] = [
  0, 0.236, 0.382, 0.5, 0.618, 0.786, 1,
];
/** Levels of the Fibonacci extension, as multiples of the first swing. */
export const FIB_EXTENSION_LEVELS: readonly number[] = [
  0, 0.236, 0.382, 0.5, 0.618, 0.786, 1, 1.618, 2.618, 3.618, 4.236,
];
/** A brush stroke is simplified to this many pixels of tolerance. */
export const BRUSH_TOLERANCE = 1.5;
/** Minimum number of points a finished path needs. */
export const PATH_MIN_POINTS = 2;

const DEFAULT_COLORS: Partial<Record<DrawingKind, string>> = {
  arrowUp: '#089981',
  arrowDown: '#f23645',
};

export function isDrawingKind(value: unknown): value is DrawingKind {
  return typeof value === 'string' && value in KIND_SPECS;
}

/** Lines that can carry a text along them. */
export function hasLineText(kind: DrawingKind): boolean {
  return kind !== 'text' && KIND_SPECS[kind].text;
}

export function defaultStyle(kind: DrawingKind): DrawingStyle {
  return {
    color: DEFAULT_COLORS[kind] ?? '#2962ff',
    opacity: 100,
    width: 2,
    dash: 'solid',
    fill: KIND_SPECS[kind].fill,
    fillColor: null,
    fillOpacity: 15,
    fontSize: hasLineText(kind) ? 12 : 16,
    textColor: null,
    bold: false,
    italic: false,
    textAlign: 'right',
    textPosition: 'above',
    barsMode: 'highLow',
  };
}

/** Which point's time and which point's price a dragged handle changes. */
export interface DragHandle {
  time: number | null;
  price: number | null;
}

/**
 * Points of a drawing dragged from `start` to `current`: only what a dragged
 * handle changes, every point by the same time and price offset otherwise.
 */
export function dragPoints(
  original: readonly DrawingPoint[],
  handle: DragHandle | null,
  start: DrawingPoint,
  current: DrawingPoint,
): DrawingPoint[] {
  if (handle)
    return original.map((point, index) => ({
      time: handle.time === index ? current.time : point.time,
      price: handle.price === index ? current.price : point.price,
    }));
  const dt = current.time - start.time;
  const dp = current.price - start.price;
  return original.map((point) => ({
    time: point.time + dt,
    price: point.price + dp,
  }));
}
