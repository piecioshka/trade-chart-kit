/**
 * The TradingView wheel zoom (`../wheelZoom.ts`) on the chart. The library's own wheel zoom keeps
 * the candle under the cursor, rounded to a candle; it is switched off and replaced by the core's
 * listener in the capture phase, which stops the event before the library sees it.
 *
 * The library's `fixRightEdge` would drop the empty space after the last candle and slide the
 * anchor, so it stays off: the right edge is clamped here instead (`clampRight`), on zoom and on
 * panning. The wheel over a price scale stretches or squeezes its prices instead.
 */
import type { DeepPartial, HandleScaleOptions, IChartApi } from 'lightweight-charts';
/** The scale handling with this zoom: a plain `handleScale: true` would turn the library's back on. */
export declare const WHEEL_HANDLE_SCALE: DeepPartial<HandleScaleOptions>;
/** The library writes into the options it is given, so pass it a copy of this. */
export declare const HANDLE_SCALE: DeepPartial<HandleScaleOptions>;
export interface WheelZoomOptions {
    /** Logical index of the last candle with data, -1 when there is none. */
    lastIndex: () => number;
    /** Empty candles the chart keeps after the last one (its `rightOffset`). */
    rightOffset: () => number;
}
export interface WheelZoom {
    /** Handles a wheel event in the capture phase; true when it zoomed or panned. */
    handle(event: WheelEvent): boolean;
    detach(): void;
}
export declare function createWheelZoom(chart: IChartApi, options: WheelZoomOptions): WheelZoom;
