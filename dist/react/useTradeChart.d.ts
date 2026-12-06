import { type RefObject } from 'react';
import type { CrosshairInfo } from '../core/types';
import type { TradeChartProps } from './TradeChart';
/**
 * Owns the core of one chart: creates it in an effect, destroys it on cleanup (safe under
 * StrictMode) and pushes each prop through its setter, so a theme or zone change never rebuilds.
 */
export declare function useTradeChart(containerRef: RefObject<HTMLDivElement | null>, props: TradeChartProps): CrosshairInfo;
