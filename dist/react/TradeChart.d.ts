import { type ChartExtensions, type ChartMarker, type ChartPriceLine, type CoreFeatures, type TradeChartEvents } from '../core/types';
import type { CompareEntry } from '../compare/types';
import type { TradeChartCore } from '../core/TradeChartCore';
import type { FootprintBar } from '../footprint/types';
import type { ChartIndicator } from '../indicators/types';
import type { Tool } from '../drawings/drawingTools';
import type { ChartDrawing } from '../drawings/model';
import type { ChartPalette } from '../palette';
import { type Candle, type ChartAlert, type ChartDisplay, type ChartTexts, type ChartType } from '../types';
import { type LegendRowEvents, type TradeChartLegendOptions } from './TradeChartLegend';
export interface TradeChartProps extends TradeChartEvents, LegendRowEvents {
    candles: readonly Candle[];
    /** Bar length in seconds. */
    timeframe: number;
    precision: number;
    /** Default `dark`. */
    theme?: 'light' | 'dark' | ChartPalette;
    /** IANA name; default the zone of the browser. Daily and longer bars are labeled in UTC, which assumes each bar's time falls within its own UTC day; a source that stamps daily bars at local midnight east of UTC shows every date one day early. */
    timeZone?: string;
    chartType?: ChartType;
    display?: Partial<ChartDisplay>;
    texts?: Partial<ChartTexts>;
    features?: Partial<CoreFeatures>;
    markers?: readonly ChartMarker[];
    priceLines?: readonly ChartPriceLine[];
    /** Price alerts to draw; shown when `features.priceAlerts` is on. */
    alerts?: readonly ChartAlert[];
    /** The alert drawn as selected; the host stores what `onAlertSelect` reports. */
    selectedAlertId?: string | null;
    /** Drawings to draw; shown and edited when `features.drawings` is on. */
    drawings?: readonly ChartDrawing[];
    /** The drawing with its handles; the host stores what `onDrawingSelect` reports. */
    selectedDrawingId?: string | null;
    /** What a click on the chart does; default `cursor`. A change drops the points placed so far. */
    tool?: Tool;
    /** False hides the price, as the legend's eye button does; default true. */
    priceVisible?: boolean;
    /**
     * Indicators to draw when `features.indicators` is on, hidden ones included: each gets a
     * legend row, a visible pane indicator also a header in its pane.
     */
    indicators?: readonly ChartIndicator[];
    /** Instruments drawn as lines when `features.compare` is on, each with a legend row. */
    compare?: readonly CompareEntry[];
    /**
     * Live bars of the volume footprint, newest last, drawn when `features.footprint` is on and
     * `chartType` is `footprint`. Pass the same bar objects again for bars that got no trades.
     */
    footprint?: readonly FootprintBar[];
    /** Default shows OHLC, change and volume; `false` hides the legend. */
    legend?: TradeChartLegendOptions | false;
    /** The legend's fold button; with `legend.collapsed` the host keeps the state. */
    onLegendCollapse?(collapsed: boolean): void;
    /** Each is called with the extensions after creation and returns its detach. */
    layers?: readonly ((ext: ChartExtensions) => () => void)[];
    /**
     * The core, once created: for what is not a prop, such as `finishPending`, `cancelPending`,
     * `cancelInteraction`, `clearMeasure`, `drawAtPointer` and `drawingAt`.
     */
    onReady?(core: TradeChartCore): void;
    /** Names the chart for screen readers: the canvases get hidden and the holder a `group` role. */
    ariaLabel?: string;
    /** The id of the host's own text summary of the chart, used with `ariaLabel`. */
    ariaDescribedBy?: string;
    className?: string;
}
/** The candlestick chart with its legend. The host sets the size through `className`. */
export declare function TradeChart(props: TradeChartProps): import("react").JSX.Element;
