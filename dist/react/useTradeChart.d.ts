import { type RefObject } from 'react';
import { TradeChartCore } from '../core/TradeChartCore';
import type { CrosshairInfo } from '../core/types';
import type { TradeChartProps } from './TradeChart';
/**
 * Owns the core of one chart: creates it in an effect, destroys it on cleanup (safe under
 * StrictMode) and pushes each prop through its setter, so a theme or zone change never rebuilds.
 */
export declare function useTradeChart(containerRef: RefObject<HTMLDivElement | null>, props: TradeChartProps): CrosshairInfo;
/** What the React chart reads back from its core. */
export interface TradeChartState {
    info: CrosshairInfo;
    /** The core while it lives, else null. */
    core: TradeChartCore | null;
    /** The last change of each compared line, from `onCompareChange`. */
    compareChanges: Record<string, number>;
}
/** `useTradeChart` with the core and the compared lines' changes, for the chart's own legend. */
export declare function useTradeChartState(containerRef: RefObject<HTMLDivElement | null>, props: TradeChartProps): TradeChartState;
