/** UTC UNIX seconds, or `YYYY-MM-DD` for daily bars. */
export type ChartTime = number | `${number}-${number}-${number}`;
/** One OHLCV bar; `time` is the bar open in UNIX seconds (UTC). */
export interface Candle {
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
    /** Bought by takers (market buys), where the source tells it apart. */
    buyVolume?: number;
}
/** How the price is drawn. */
export type ChartType = 'bars' | 'candles' | 'hollow' | 'heikinAshi' | 'line' | 'lineMarkers' | 'step' | 'area' | 'baseline' | 'columns' | 'footprint';
export type ScaleMode = 'normal' | 'log' | 'percent';
export type LineDash = 'solid' | 'dashed' | 'dotted';
/** Which bars the high and low lines look at. */
export type HighLowRange = 'visible' | 'all';
export declare const HIGH_LOW_RANGES: readonly HighLowRange[];
/** Everything the chart shows that is not a color of the theme. */
export interface ChartDisplay {
    crosshair: boolean;
    crosshairDash: LineDash;
    crosshairWidth: number;
    fontSize: number;
    gridDash: LineDash;
    gridHorizontal: boolean;
    gridVertical: boolean;
    highLowDash: LineDash;
    highLowRange: HighLowRange;
    highLowWidth: number;
    marginBottom: number;
    marginRight: number;
    marginTop: number;
    scaleMode: ScaleMode;
    sessionBreakDash: LineDash;
    sessionBreakWidth: number;
    sessionBreaks: boolean;
    volumeHeight: number;
    watermark: boolean;
    weekends: boolean;
    /** Opacity in percent of the weekend shading over `palette.weekend`. */
    weekendOpacity: number;
    /** Candle colors; `null` follows the theme. */
    upColor: string | null;
    downColor: string | null;
    borders: boolean;
    wicks: boolean;
    /** Candle bodies without a fill: only their borders and wicks show. */
    hollow: boolean;
    lastPriceLine: boolean;
    lastPriceLabel: boolean;
    barCountdown: boolean;
    highLow: boolean;
    highLowColor: string | null;
    /** Bars outside the session; `false` hides the weekend bars (the host drops them). */
    offSessionBars: boolean;
    /** The crosshair snaps to the close of the bar under the pointer. */
    crosshairMagnet: boolean;
    lastPriceLineWidth: number;
    lastPriceLineDash: LineDash;
    /** Width and style of the line chart types (line, step, area, baseline). */
    lineChartWidth: number;
    lineChartDash: LineDash;
    /**
     * The line, line with markers and step types go from blue at the lowest close in view to
     * violet at the highest, instead of `palette.line`.
     */
    lineChartGradient: boolean;
    /**
     * Lines of the price alerts; their markers on the price scale and the "+" by it stay when
     * the lines are hidden.
     */
    alertLines: boolean;
    alertLineWidth: number;
    alertLineDash: LineDash;
    /**
     * Whether alert lines take the pointer: drag, select, the + and × controls and double-click
     * to edit. When false the lines are drawn but every press reaches the host.
     */
    alertInput: boolean;
    /** Drawing points snap to the open, high, low or close of their bar; Cmd or Ctrl flips it. */
    drawingMagnet: boolean;
}
/** A price the host watches; the chart draws a line there. */
export interface ChartAlert {
    id: string;
    price: number;
}
export declare const DEFAULT_DISPLAY: ChartDisplay;
/** Words the chart writes itself; the host passes its own language. */
export interface ChartTexts {
    /** Names of the days, Sunday first. */
    weekdays: readonly string[];
    /** Short names of the months, January first. */
    months: readonly string[];
    high: string;
    low: string;
    /** How the measurement counts bars; `{count}` stands for the number. */
    measureBars: string;
    legend: {
        open: string;
        high: string;
        low: string;
        close: string;
        volume: string;
        change: string;
        collapse: string;
        expand: string;
        /** The eye of a hidden row. */
        show: string;
        /** The eye of a shown row. */
        hide: string;
        settings: string;
        remove: string;
    };
}
export declare const DEFAULT_TEXTS: ChartTexts;
