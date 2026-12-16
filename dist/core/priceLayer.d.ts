import { type IChartApi, type ISeriesApi, type ISeriesPrimitive, type SeriesType, type Time } from 'lightweight-charts';
import type { ChartPalette } from '../palette';
import type { Candle, ChartDisplay, ChartType } from '../types';
import { type PriceColors } from './priceSeries';
/** What the price layer draws from: the core's current settings. */
export interface PriceLook {
    candles: readonly Candle[];
    chartType: ChartType;
    display: ChartDisplay;
    palette: ChartPalette;
    precision: number;
    /** False hides the price: see-through candles, no last price, type series off. */
    priceVisible: boolean;
    roundPrices: boolean;
    volume: boolean;
}
/**
 * The series of the price and the volume. The candle series stays on every chart type: it holds
 * the core primitives, the markers and the price lines, and goes see-through while another series
 * (`typeSeries`) draws the price. Extension primitives sit on whichever series draws it.
 */
export declare class PriceLayer {
    private readonly chart;
    private readonly look;
    private readonly onSeriesChange;
    readonly candleSeries: ISeriesApi<'Candlestick'>;
    private typeSeries;
    private volume;
    private readonly primitives;
    private readonly roundPrices;
    private roundPricesAttached;
    private readonly heikinAshiTail;
    /** What the points of `typeSeries` are colored by now; null without a gradient. */
    private gradient;
    constructor(chart: IChartApi, look: () => PriceLook, onSeriesChange: (series: ISeriesApi<SeriesType>) => void);
    /** The series that draws the price. */
    priceSeries(): ISeriesApi<SeriesType>;
    volumeSeries(): ISeriesApi<'Histogram'> | null;
    /** A primitive of an extension; `rank` orders it (see `PrimitiveRegistry`). */
    attachPrimitive(primitive: ISeriesPrimitive<Time>, rank?: number): () => void;
    colors(): PriceColors;
    /** Every bar sent again. */
    setData(): void;
    /** Only the newest bar sent, after a tick or one more bar. */
    updateTail(): void;
    /**
     * Colors the line again when the closes in view have changed, after a pan, a zoom, a live
     * price past them or a switch of the option; true when every point was sent.
     */
    syncGradient(): boolean;
    /** The price format on the price series, with bold round prices if asked. */
    applyFormat(): void;
    /** The series of the chart type built anew, for a new type or new colors. */
    rebuild(): void;
    /** Candle colors and the last price line on whichever series shows the price. */
    applyLook(): void;
    /** The volume series and the round prices, added or removed as the features say. */
    sync(): void;
    applyVolumeMargins(): void;
    /** New theme or candle colors on the series that are there: none is rebuilt. */
    repaint(): void;
    /** Volume bars again, in the colors of a new palette. */
    repaintVolume(): void;
    /** Detaches every primitive; `chart.remove()` does not call `detached()` on its own. */
    detach(): void;
    private priceFormat;
    private createTypeSeries;
    private setTypeData;
    private gradientInView;
    private syncVolume;
}
