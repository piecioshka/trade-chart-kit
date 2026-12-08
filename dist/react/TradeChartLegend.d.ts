import type { ReactNode } from 'react';
import type { CompareEntry } from '../compare/types';
import type { CrosshairInfo } from '../core/types';
import type { ChartIndicator } from '../indicators/types';
import type { Candle, ChartTexts } from '../types';
/** What the chart's own legend shows; the host stores the options. */
export interface TradeChartLegendOptions {
    title?: string;
    instrument?: string;
    /** Values of the indicators and the volume in their rows; default true. */
    showIndicatorValues?: boolean;
    /** Names with their parameters; default true. */
    showIndicatorParams?: boolean;
    /** The volume row: none, shown, or listed with its bars hidden; default `off`. */
    volume?: 'off' | 'on' | 'hidden';
    /** The values and the indicator list folded; without it the chart keeps its own state. */
    collapsed?: boolean;
    /**
     * A node for the bar the legend shows, rendered after the values row; called with the time of
     * the bar the legend shows (under the pointer, else the newest); null only without bars.
     */
    extra?: (time: number | null) => ReactNode;
}
/** What a legend row reports back to the host. */
export interface LegendRowEvents {
    onIndicatorToggle?(id: string): void;
    onIndicatorEdit?(id: string): void;
    onIndicatorRemove?(id: string): void;
    onVolumeToggle?(): void;
    onVolumeEdit?(): void;
    onVolumeRemove?(): void;
    onCompareToggle?(key: string): void;
    onCompareRemove?(key: string): void;
}
interface TradeChartLegendProps extends LegendRowEvents {
    options: TradeChartLegendOptions;
    info: CrosshairInfo;
    last: Candle | null;
    precision: number;
    texts: ChartTexts['legend'];
    indicators: readonly ChartIndicator[];
    compare: readonly CompareEntry[];
    compareChanges: Record<string, number>;
    collapsed: boolean;
    onCollapse(): void;
    /** The volume value and the volume row; false while the chart draws no volume. */
    volumeValue: boolean;
}
/** The legend of `<TradeChart>`: the bar's values, the compared lines and the indicators. */
export declare function TradeChartLegend(props: TradeChartLegendProps): import("react").JSX.Element;
export {};
