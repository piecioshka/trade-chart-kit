/**
 * Mouse wheel zoom of a chart, the way TradingView does it. The view is a span on a logical axis
 * (candle indexes, fractional). One point, the anchor, keeps its place on the screen while the span
 * grows or shrinks around it:
 *
 * - a plain wheel anchors the last candle with data, so only the left edge moves;
 * - Cmd (Ctrl) + wheel anchors the exact point under the cursor, so both edges move.
 *
 * An anchor outside the view falls back to the nearer edge. When an edge reaches the first candle or
 * the limit of the blank future, the zoom stops there instead of sliding the anchor.
 */
export interface Span {
    from: number;
    to: number;
}
export interface ZoomBounds {
    /** The leftmost logical position the view may show (the first candle). */
    min: number;
    /** The rightmost logical position a view of `span` candles may show. */
    maxRight: (span: number) => number;
    /** The most candles the view may show, where the chart cannot draw them narrower; no limit when left out. */
    maxSpan?: number;
}
/** Change of the span per wheel pixel: the span becomes span x e^(0.002 x pixels). */
export declare const WHEEL_ZOOM_RATE = 0.002;
/**
 * Price scale wheel zoom (the vertical axis, not the time span): the range becomes range x
 * e^(0.0015 x step), with each wheel step clamped to this many pixels.
 */
export declare const WHEEL_ZOOM = 0.0015;
export declare const MAX_WHEEL_STEP = 100;
/** Fewest candles a zoom-in leaves on the chart. */
export declare const MIN_VISIBLE_BARS = 5;
/** Largest share of the view the blank future after the last candle may take. */
export declare const FUTURE_SHARE = 0.9;
/** The vertical wheel move in pixels; browsers also report it in lines (1) and pages (2). */
export declare function wheelPixels(deltaY: number, deltaMode: number): number;
/** Which kind of wheel move this is: a zoom around the last candle, around the cursor, or a pan. */
export declare function wheelIntent(event: {
    deltaX: number;
    deltaY: number;
    shiftKey: boolean;
    metaKey: boolean;
    ctrlKey: boolean;
}): 'zoom-last' | 'zoom-cursor' | 'pan';
/**
 * The right edge a view of `span` candles may reach: the configured empty space after the last
 * candle, or up to `FUTURE_SHARE` of the view, whichever is larger. The half candle is the width of
 * the last candle itself.
 */
export declare function futureLimit(lastIndex: number, rightOffset: number): (span: number) => number;
/**
 * The view after a wheel move of `pixels` (positive zooms out) around `target`. The anchor keeps its
 * share of the view, so it stays at the same place on the screen; the new span is shortened until
 * both edges fit the bounds. A view that already reaches past a bound may stay there but not grow
 * further past it.
 */
export declare function zoomSpan(view: Span, target: number, pixels: number, bounds: ZoomBounds, minSpan?: number): Span;
/**
 * A view that reaches past the blank future limit, moved back left by the excess. Panning and new
 * candles go through this; the span stays.
 */
export declare function clampRight(view: Span, maxRight: (span: number) => number): Span;
/**
 * The fractional bar index under a pixel column of a pane `width` wide whose view is `edges`. The
 * last column maps to the right edge, so it stays exact where `coordinateToLogical` rounds up.
 */
export declare function cursorLogical(edges: Span, x: number, width: number): number;
