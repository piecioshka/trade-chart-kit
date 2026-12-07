import type { MouseEventParams } from 'lightweight-charts';
import type { Candle } from '../types';
import type { DrawingToolsOptions } from './drawingToolsTypes';
import { type Px } from './geometry';
import type { DrawingPoint } from './model';
/** The modifier keys that flip the drawing magnet. */
export interface MagnetKeys {
    metaKey: boolean;
    ctrlKey: boolean;
}
/**
 * Pixels of the main pane and the chart points under them, for the tools: the hit test, the
 * bars and the drawing magnet.
 */
export declare class ChartPoints {
    private readonly options;
    constructor(options: DrawingToolsOptions);
    /** The chart point under a crosshair event of the main pane, or null. */
    pointAt(param: MouseEventParams): DrawingPoint | null;
    /** Chart point under pane coordinates of the main pane, or null outside it. */
    pointAtCoordinate(x: number, y: number): DrawingPoint | null;
    /** The drawing under a point of the main pane, or null. */
    hitAt(x: number, y: number): string | null;
    /** A client point in pixels from the top-left corner of the chart element. */
    localPoint(event: MouseEvent): {
        x: number;
        y: number;
    };
    /** The y of a price on the main pane, or null. */
    priceY(price: number): number | null;
    candles(): readonly Candle[];
    /**
     * A point moved to the open, high, low or close of its bar when the drawing
     * magnet is on; Cmd or Ctrl held turns it the other way around.
     */
    magnetized(point: DrawingPoint, keys?: MagnetKeys): DrawingPoint;
    /** Chart points of pixels; between two bars a point keeps its fractional bar. */
    strokePoints(pixels: Px[], times: number[]): DrawingPoint[];
    /** The window of the chart, for the listeners of a press held outside it. */
    window(): Window | null;
    /** The bar a time falls in or opens at, or null before the first one. */
    private candleAt;
}
