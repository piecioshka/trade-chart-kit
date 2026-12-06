import type { CrosshairInfo } from '../core/types';
import type { Candle, ChartTexts } from '../types';
export interface ChartLegendProps {
    info: CrosshairInfo;
    /** The newest bar, shown while the pointer is off the bars. */
    last: Candle | null;
    precision: number;
    texts: ChartTexts['legend'];
    title?: string;
    instrument?: string;
    collapsed: boolean;
    onToggle(): void;
}
/** Which parts of the values row show, like the usual legend settings. */
export interface LegendParts {
    /** Open, high, low and close; default true. */
    ohlc?: boolean;
    /** Change of the bar, close against open; default true. */
    change?: boolean;
    /** Volume; default true. */
    volume?: boolean;
}
export interface LegendValuesProps {
    /** The bar to describe; null renders nothing. */
    candle: Candle | null;
    precision: number;
    texts: ChartTexts['legend'];
    parts?: LegendParts;
}
/**
 * OHLC, change and volume of a bar with the package's markup and class names, for a host
 * that builds its own legend around it. Renders nothing without a bar or with every part off.
 */
export declare function LegendValues(props: LegendValuesProps): import("react").JSX.Element | null;
/** Title, OHLC, change and volume of the bar under the pointer. */
export declare function ChartLegend(props: ChartLegendProps): import("react").JSX.Element;
