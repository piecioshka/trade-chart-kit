import type { Candle } from '../types';
/** An instrument drawn as a line next to the chart's own, given by the host. */
export interface CompareEntry {
    key: string;
    candles: readonly Candle[];
    color: string;
    name: string;
    /** A hidden entry draws nothing and reports no change. */
    hidden?: boolean;
}
