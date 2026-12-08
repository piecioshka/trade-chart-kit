import type { ReactNode } from 'react';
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
    /** The list of compared lines, shown even while collapsed. */
    compareRows?: ReactNode;
    /** The list of indicators and volume, hidden while collapsed. */
    rows?: ReactNode;
    /** How many entries `rows` has, shown on the expand button while collapsed. */
    rowCount?: number;
    /** Shown after the values row while the legend is expanded. */
    extra?: ReactNode;
    /** Which parts of the values row show; default all. */
    parts?: LegendParts;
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
/**
 * Title, OHLC, change and volume of the bar under the pointer, and the lists of compared lines
 * and indicators under them.
 */
export declare function ChartLegend(props: ChartLegendProps): import("react").JSX.Element;
