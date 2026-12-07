import type { ChartExtensions, TradeChartEvents } from '../core/types';
import { type DrawingToolsOptions, type Tool } from './drawingTools';
import { DrawingsPrimitive } from './DrawingsPrimitive';
import type { ChartDrawing, DrawingKind } from './model';
/** What the feature reads from the core at the moment it needs it. */
export interface DrawingsContext {
    /** Length of a bar in seconds. */
    barSeconds: number;
    /** Weekend bars are hidden, so times past the newest bar skip them too. */
    skipWeekends: boolean;
    /** Height of the main pane in pixels. */
    paneHeight: number;
    /** Width of the plot area in pixels, without the price scale. */
    paneWidth: number;
    /** The drawing magnet; Cmd or Ctrl held turns it the other way around. */
    magnet: boolean;
    /** How a measurement counts bars; `{count}` stands for the number. */
    measureBars: string;
}
export interface DrawingsFeatureOptions {
    extensions: Pick<ChartExtensions, 'attachPrimitive' | 'onCandles'> & DrawingToolsOptions['extensions'];
    events(): TradeChartEvents;
    state(): DrawingsContext;
    /** Whether alert lines take presses (`alertInput()`) has changed. */
    alertInputChanged?(): void;
    /** Builds the primitive; replaceable in tests. */
    createPrimitive?(): DrawingsPrimitive;
}
/**
 * Drawings on the main pane: the host's list drawn over the candles, the selected one with its
 * handles, the hit test that tells which drawing is under a point, and the tools that place,
 * select and drag them. The pointer handlers are registered when the feature is created, so
 * they run before any handler of the host; nothing is attached and every handler does nothing
 * until `sync(true)`.
 */
export declare class DrawingsFeature {
    private readonly options;
    private primitive;
    private detach;
    private drawings;
    private selected;
    private readonly tools;
    constructor(options: DrawingsFeatureOptions);
    /** Attaches or detaches the primitive; the same state twice does nothing. */
    sync(enabled: boolean): void;
    private release;
    private attach;
    /** The host's list; during a drag the dragged drawing stays where the pointer has it. */
    setDrawings(drawings: readonly ChartDrawing[]): void;
    /** Changing the tool drops the points placed so far. */
    setTool(tool: Tool): void;
    /** Ends an open path (Enter); with fewer than two points it does nothing. */
    finishPending(): void;
    /** Drops the points placed so far. */
    cancelPending(): void;
    /** Removes the measurement and drops the pending points, as Esc on the chart does. */
    cancelInteraction(): void;
    /** Removes the measurement, after the timeframe changed say. */
    clearMeasure(): void;
    /** Whether alert lines take presses: with the cursor and no measurement following. */
    alertInput(): boolean;
    /** A one-point line where the pointer is; false when the pointer is not over the chart. */
    drawAtPointer(kind: DrawingKind): boolean;
    setSelected(id: string | null): void;
    /** The bar length, the weekends and the texts again, after any of them changed. */
    refresh(): void;
    /**
     * The drawing at a point of the main pane, or null: also while the feature is off, and
     * outside the plot area of the main pane.
     */
    drawingAt(x: number, y: number): string | null;
    private setTimes;
}
