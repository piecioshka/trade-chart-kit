import { LineStyle, type IPrimitivePaneView, type ISeriesApi, type ISeriesPrimitive, type LineWidth, type SeriesAttachedParameter, type SeriesType, type Time } from 'lightweight-charts';
import type { Candle, HighLowRange } from '../types';
/** Bar indexes in view, as lightweight-charts reports them (fractional at the edges). */
export interface LogicalRange {
    from: number;
    to: number;
}
/** The bars a logical range covers, partly shown edge bars included. */
export declare function barsInRange(candles: readonly Candle[], range: LogicalRange | null): readonly Candle[];
export interface HighLow {
    high: number;
    low: number;
}
/** Highest and lowest price of the given bars. */
export declare function highLow(candles: readonly Candle[]): HighLow | null;
/**
 * Two price lines with "High" and "Low" labels at the extremes of the
 * bars in view or of all of them. The chart draws price line titles on its top
 * layer, over the "+" by the price scale, so the titles are drawn here, on the
 * normal layer, instead.
 */
export declare class HighLowLines implements ISeriesPrimitive<Time> {
    private readonly series;
    private lines;
    private visible;
    private color;
    private lineWidth;
    private lineStyle;
    private titles;
    private levels;
    private candles;
    private range;
    private mode;
    private params;
    private readonly titleView;
    constructor(series: ISeriesApi<SeriesType>);
    attached(params: SeriesAttachedParameter<Time>): void;
    detached(): void;
    paneViews(): readonly IPrimitivePaneView[];
    /** "High" and "Low" in a box of the line color, at the pane's right edge. */
    private drawTitles;
    update(candles: readonly Candle[]): void;
    /** The bars in view changed (scroll, zoom). */
    setRange(range: LogicalRange | null): void;
    setMode(mode: HighLowRange): void;
    private measure;
    setVisible(visible: boolean): void;
    setColor(color: string): void;
    setLine(width: LineWidth, style: LineStyle): void;
    setTitles(high: string, low: string): void;
    private render;
    private remove;
}
