import type { IPrimitivePaneView, ISeriesPrimitive, ISeriesPrimitiveAxisView, PrimitiveHoveredItem, SeriesAttachedParameter, Time } from 'lightweight-charts';
import { type Handle } from './handles';
import { type ChartDrawing } from './model';
/** Id of the measurement the Shift click makes; it has no handles. */
export declare const MEASURE_ID = "measure";
export interface DrawingsState {
    drawings: readonly ChartDrawing[];
    /** The drawing being placed, with the cursor as its last point. */
    preview: ChartDrawing | null;
    selectedId: string | null;
    /** The drawing under the pointer, which shows its points like a selected one. */
    hoveredId: string | null;
    /** Bar open times of the loaded candles, ascending. */
    times: number[];
    barSeconds: number;
    /** Weekend bars are hidden, so times past the newest bar skip them too. */
    skipWeekends: boolean;
    /** How a measurement counts bars; `{count}` stands for the number. */
    measureBars: string;
    /** Hover and click hits only make sense while the cursor tool is active. */
    interactive: boolean;
}
export declare class DrawingsPrimitive implements ISeriesPrimitive<Time> {
    private params;
    private state;
    /** Price labels of horizontal lines on the axis, by drawing id. */
    private readonly axisLabels;
    /** Text boxes measured while drawing, reused for hit tests. */
    private textBoxes;
    private readonly paneView;
    attached(params: SeriesAttachedParameter<Time>): void;
    detached(): void;
    update(patch: Partial<DrawingsState>): void;
    /** What is drawn now: the drawings, the selection and the rest of the state. */
    current(): Readonly<DrawingsState>;
    /** Shows the points of the drawing under the pointer; null when there is none. */
    setHovered(hoveredId: string | null): void;
    paneViews(): readonly IPrimitivePaneView[];
    /** Vertical lines get their time on the axis. */
    timeAxisViews(): readonly ISeriesPrimitiveAxisView[];
    /**
     * Horizontal lines get their price on the axis as a price line without a
     * line, so the label is the same size as the chart's own price labels.
     */
    private syncAxisLabels;
    hitTest(x: number, y: number): PrimitiveHoveredItem | null;
    /** Handle of a drawing under the cursor, for reshaping the drawing with it. */
    handleAt(x: number, y: number): {
        id: string;
        handle: Handle;
    } | null;
    /** The cursor over a handle tells which way it stretches the drawing. */
    private handleHit;
    private project;
    private priceToY;
    private draw;
    private drawOne;
    /** Pixels of the bars of a pattern and the space between two of them. */
    private patternBars;
    private drawBars;
    /** A label on a colored chip, one line per entry, its box from `top` down. */
    private drawChip;
    private formatPrice;
    private barsBetween;
    private drawMeasure;
    /** Corners of the zone between the entry's level and another price's, in pixels. */
    private zone;
    private drawPosition;
    /** Measures the text of a line and finds its place; null without a text. */
    private placeLineText;
    /** Keeps what is drawn next out of the text, so a line never crosses it out. */
    private cutOutText;
    private drawLineText;
    private drawArrow;
    private drawChannel;
    private drawText;
    private drawFib;
    /** The levels of an extension run from the leftmost point to the right edge. */
    private drawFibExtension;
    private drawPitchfork;
    private drawHandles;
    /** Closed outline of an area shape, in pixels. */
    private outline;
    private hitDistance;
    private fibExtensionHit;
    private fibHit;
}
