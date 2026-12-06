import type { CrosshairInfo } from '../core/types';
import type { Candle, ChartTexts } from '../types';
export interface ChartLegendProps {
    info: CrosshairInfo;
    /** The newest bar, shown while the pointer is off the bars. */
    last: Candle | null;
    /** Close of the bar before the shown one; the change is measured against it. */
    previousClose: number | null;
    precision: number;
    texts: ChartTexts['legend'];
    title?: string;
    instrument?: string;
    collapsed: boolean;
    onToggle(): void;
}
/** Title, OHLC, change and volume of the bar under the pointer. */
export declare function ChartLegend(props: ChartLegendProps): import("react").JSX.Element;
