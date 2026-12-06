import type { ChartExtensions } from '../core/types';
import { DrawingsPrimitive } from './DrawingsPrimitive';
import type { ChartDrawing } from './model';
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
}
export interface DrawingsFeatureOptions {
    extensions: Pick<ChartExtensions, 'attachPrimitive' | 'candles' | 'onCandles'>;
    state(): DrawingsContext;
    /** Builds the primitive; replaceable in tests. */
    createPrimitive?(): DrawingsPrimitive;
}
/**
 * Drawings on the main pane: the host's list drawn over the candles, the selected one with its
 * handles, and the hit test that tells which drawing is under a point. Nothing is attached or
 * listened to until `sync(true)`.
 */
export declare class DrawingsFeature {
    private readonly options;
    private primitive;
    private detach;
    private drawings;
    private selected;
    constructor(options: DrawingsFeatureOptions);
    /** Attaches or detaches the primitive; the same state twice does nothing. */
    sync(enabled: boolean): void;
    setDrawings(drawings: readonly ChartDrawing[]): void;
    setSelected(id: string | null): void;
    /** The bar length and the weekends again, after the timeframe or the display changed. */
    refresh(): void;
    /**
     * The drawing at a point of the main pane, or null: also while the feature is off, and
     * outside the plot area of the main pane.
     */
    drawingAt(x: number, y: number): string | null;
    private setTimes;
}
