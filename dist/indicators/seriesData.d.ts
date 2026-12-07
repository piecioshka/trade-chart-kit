import type { HistogramData, LineData, Time, WhitespaceData } from 'lightweight-charts';
import type { IndicatorOutput } from './types';
/** A set opacity applies to every line and bar of the indicator. */
export declare function tintOf(opacity: number | undefined): (color: string) => string;
type SeriesPoint = LineData<Time> | HistogramData<Time> | WhitespaceData<Time>;
/**
 * Series data of an output; histogram bars keep their own tinted colors. `gapTimes` (the bar
 * times) makes a line break on the bars it has no value for.
 */
export declare function seriesData(output: IndicatorOutput, tint: (color: string) => string, gapTimes?: readonly number[]): SeriesPoint[];
export {};
