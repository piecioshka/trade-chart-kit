import { LineStyle, type IChartApi, type ISeriesApi, type SeriesType } from 'lightweight-charts';
import { type ChartPalette } from '../palette';
import type { Candle, ChartDisplay, ChartType, LineDash } from '../types';
import { type GradientRange } from './lineGradient';
/** The styles furthest apart: the library's `Dashed` and `Dotted` look alike on a thin line. */
export declare const LINE_STYLES: Record<LineDash, LineStyle>;
/** Chart types drawn as a line, which take the line width and style. */
export declare const LINE_CHART_TYPES: ReadonlySet<ChartType>;
/** Colors of the price, the theme's unless the display overrides up and down. */
export interface PriceColors {
    up: string;
    down: string;
    line: string;
}
/**
 * Candles are drawn by the candle series itself; every other type has its own series. The
 * footprint is not part of the core, so its type shows the candles.
 */
export declare const candlesShown: (type: ChartType) => boolean;
export declare const bar: (candle: Candle) => {
    time: import("lightweight-charts").UTCTimestamp;
    open: number;
    high: number;
    low: number;
    close: number;
};
export declare const volumeBar: (candle: Candle, palette: ChartPalette) => {
    time: import("lightweight-charts").UTCTimestamp;
    value: number;
    color: string;
};
export declare function closePoint(candle: Candle, type: ChartType, colors: PriceColors, gradient?: GradientRange | null): {
    time: import("lightweight-charts").UTCTimestamp;
    value: number;
} | {
    color: string;
    time: import("lightweight-charts").UTCTimestamp;
    value: number;
};
/** The data of a price series of `type`. */
export declare function priceData(type: ChartType, candles: readonly Candle[], colors: PriceColors, gradient?: GradientRange | null): {
    time: import("lightweight-charts").UTCTimestamp;
    open: number;
    high: number;
    low: number;
    close: number;
}[] | ({
    time: import("lightweight-charts").UTCTimestamp;
    value: number;
} | {
    color: string;
    time: import("lightweight-charts").UTCTimestamp;
    value: number;
})[];
/** A new series on the main pane that draws the price as `type`. */
export declare function createPriceSeries(chart: IChartApi, type: ChartType, colors: PriceColors, candles: readonly Candle[]): ISeriesApi<SeriesType>;
/**
 * New colors on an existing price series of `type`; the series stays, so extensions keep it.
 * Columns color each bar, so their data goes again too.
 */
export declare function recolorPriceSeries(series: ISeriesApi<SeriesType>, type: ChartType, colors: PriceColors, candles: readonly Candle[]): void;
/** The last closed Heikin Ashi bar, so a live update needs only one more. */
export declare class HeikinAshiTail {
    private bars;
    private previous;
    /** The Heikin Ashi bar of the newest candle. */
    next(candles: readonly Candle[], last: Candle): Candle;
}
/** The newest point of a price series after a live update. */
export declare function updatePriceSeries(series: ISeriesApi<SeriesType>, type: ChartType, candles: readonly Candle[], colors: PriceColors, tail: HeikinAshiTail, gradient?: GradientRange | null): void;
/**
 * Options of the candle series: see-through when another type draws the price or the price is
 * hidden, hollow up candles for `hollow`, every body empty with the display's `hollow`.
 */
export declare function candleLook(type: ChartType, display: Pick<ChartDisplay, 'hollow' | 'borders' | 'wicks'>, colors: PriceColors, priceVisible?: boolean): {
    upColor: string;
    downColor: string;
    borderUpColor: string;
    borderDownColor: string;
    wickUpColor: string;
    wickDownColor: string;
    borderVisible: boolean;
    wickVisible: boolean;
};
/** The last price line and label, on whichever series draws the price. */
export declare function lastPriceLook(display: Pick<ChartDisplay, 'lastPriceLine' | 'lastPriceLabel' | 'lastPriceLineWidth' | 'lastPriceLineDash'>, color: string): {
    priceLineVisible: boolean;
    priceLineWidth: import("lightweight-charts").LineWidth;
    priceLineStyle: LineStyle;
    lastValueVisible: boolean;
    priceLineColor: string;
};
/** Line width and style of the line chart types. */
export declare function lineLook(type: ChartType, display: Pick<ChartDisplay, 'lineChartWidth' | 'lineChartDash'>): {
    lineWidth?: undefined;
    lineStyle?: undefined;
} | {
    lineWidth: import("lightweight-charts").LineWidth;
    lineStyle: LineStyle;
};
