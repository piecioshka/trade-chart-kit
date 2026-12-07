import type { ChartExtensions, ChartMarker, ChartPriceLine, CoreFeatures, TradeChartEvents } from '../core/types';
import type { TradeChartCore } from '../core/TradeChartCore';
import type { Tool } from '../drawings/drawingTools';
import type { ChartDrawing } from '../drawings/model';
import type { ChartPalette } from '../palette';
import { type Candle, type ChartAlert, type ChartDisplay, type ChartTexts, type ChartType } from '../types';
export interface TradeChartProps extends TradeChartEvents {
    candles: readonly Candle[];
    /** Bar length in seconds. */
    timeframe: number;
    precision: number;
    /** Default `dark`. */
    theme?: 'light' | 'dark' | ChartPalette;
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
    /** Default shows OHLC, change and volume; `false` hides the legend. */
    legend?: {
        title?: string;
        instrument?: string;
    } | false;
    /** Each is called with the extensions after creation and returns its detach. */
    layers?: readonly ((ext: ChartExtensions) => () => void)[];
    /**
     * The core, once created: for what is not a prop, such as `finishPending`, `cancelPending`,
     * `cancelInteraction`, `clearMeasure`, `drawAtPointer` and `drawingAt`.
     */
    onReady?(core: TradeChartCore): void;
    className?: string;
}
/** The candlestick chart with its legend. The host sets the size through `className`. */
export declare function TradeChart(props: TradeChartProps): import("react").JSX.Element;
