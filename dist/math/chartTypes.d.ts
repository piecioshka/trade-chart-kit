import type { Candle, ChartType } from '../types';
export declare const CHART_TYPE_GROUPS: ChartType[][];
export declare const CHART_TYPES: ChartType[];
export declare const isChartType: (value: unknown) => value is ChartType;
/**
 * Heikin Ashi candles: the close is the average of the bar, the open the
 * middle of the previous Heikin Ashi body, so trends read as runs of one color.
 */
export declare function heikinAshi(candles: readonly Candle[]): Candle[];
