import { type MouseEventParams } from 'lightweight-charts';
import type { CandlesKind, ChartExtensions, TradeChartEvents } from '../core/types';
import { type Point } from './compare';
import type { CompareEntry } from './types';
export interface CompareFeatureOptions {
    extensions: Pick<ChartExtensions, 'chart' | 'candles'>;
    events(): Pick<TradeChartEvents, 'onCompareChange'>;
}
/**
 * Instruments of the host drawn as lines next to the price, on the same scale. Their points sit
 * on the chart's bars only (see `alignCompare`), or the time scale would grow bars the candles
 * lack. Each line counts toward the auto scale. Nothing is drawn until `sync(true)`; the core
 * calls it directly on each change of the bars, the visible range and the crosshair.
 */
export declare class CompareFeature {
    private readonly options;
    private entries;
    private readonly lines;
    private enabled;
    /** The bar time under the pointer, or null while it is off the bars. */
    private hoveredTime;
    constructor(options: CompareFeatureOptions);
    /** Draws or removes everything; true when the state changed. */
    sync(enabled: boolean): boolean;
    /** The host's entries; a hidden one stays in the list but draws nothing and reports nothing. */
    setCompare(entries: readonly CompareEntry[]): void;
    /**
     * New bars of the core: a tick moves only the last point of each line, any other change takes
     * the full pass. Nothing while off.
     */
    candlesChanged(kind: CandlesKind): void;
    /** Each line is measured from the first bar in view. */
    rangeChanged(): void;
    /** Each line is measured up to the bar under the pointer. */
    crosshairMoved(param: MouseEventParams): void;
    /** The closes of the drawn lines on the loaded bars; none while off. */
    comparedCloses(): {
        key: string;
        points: Point[];
    }[];
    private chart;
    private clearLines;
    private syncLines;
    /** A line with no point on the live bar takes the full pass. */
    private tickLines;
    private line;
    /** The change of each drawn line as the chart's percent scale shows it. */
    private changes;
    private emit;
}
