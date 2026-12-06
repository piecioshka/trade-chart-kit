import type { IChartApi, ISeriesApi, LogicalRange, SeriesType } from 'lightweight-charts';
import { type ChartPalette } from '../palette';
import { type FuturePoint } from '../primitives/futureTimeLabel';
import type { Candle, ChartDisplay, ChartTexts } from '../types';
import { type PriceColors } from './priceSeries';
import type { CoreFeatures } from './types';
/** The weekend shading: the palette color at the display opacity. */
export declare const weekendFill: (palette: ChartPalette, display: ChartDisplay) => string;
/** Where the bars sit in time: the input of the labels, the breaks and the shading. */
export interface BarClock {
    candles: readonly Candle[];
    timeframeSeconds: number;
    timeZone: string;
    /** The host hides the weekend bars: labels, breaks and times skip them, nothing is shaded. */
    skipWeekends: boolean;
}
/** Whether a chart hides its weekend bars; weekly and longer bars always stay. */
export declare const skipsWeekends: (offSessionBars: boolean, timeframeSeconds: number) => boolean;
/** What the time labels, the session breaks and the weekend shading get from a clock. */
export declare function clockParts({ candles, timeframeSeconds, timeZone, skipWeekends, }: BarClock): {
    labels: {
        times: number[];
        barSeconds: number;
        timeZone: string;
        skipWeekends: boolean;
    };
    breaks: {
        times: number[];
        barSeconds: number;
        timeZone: string;
        skipWeekends: boolean;
    };
    shaded: number[];
};
/**
 * The primitives every chart has, on the candle series: weekend shading, session breaks, time
 * labels, the future time label, the high and low lines and the bar countdown. The core passes
 * its time zone to every one of them; none relies on a default zone.
 */
export declare class CorePrimitives {
    private readonly series;
    private readonly weekends;
    private readonly sessionBreaks;
    private readonly timeLabels;
    private readonly futureTime;
    private readonly highLow;
    private readonly countdown;
    constructor(series: ISeriesApi<SeriesType>);
    attach(chart: IChartApi): void;
    /** `chart.remove()` does not call `detached()`, so the countdown's timer would keep running. */
    detach(): void;
    /** Vertical grid lines in panes added since the last call. */
    addGrid(chart: IChartApi): void;
    setCandles(candles: readonly Candle[]): void;
    /** Bar times, bar length and time zone of the labels, breaks and shading. */
    setClock(clock: BarClock): void;
    setRange(range: LogicalRange | null): void;
    setFuturePoint(point: FuturePoint | null): void;
    applyPalette(palette: ChartPalette, colors: PriceColors, display: ChartDisplay): void;
    applyDisplay(display: ChartDisplay, palette: ChartPalette): void;
    /** The high/low lines and the bar countdown, by the display and the features; both go with the price. */
    applyExtras(display: ChartDisplay, features: CoreFeatures, priceVisible?: boolean): void;
    applyTexts(texts: ChartTexts): void;
    private all;
}
