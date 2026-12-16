import { type LogicalRange } from '../primitives/highLow';
import type { Candle, ChartType } from '../types';
/** The closes at the two ends of the gradient. */
export interface GradientRange {
    low: number;
    high: number;
}
/** The closes of the bars in view, or null when the type has no gradient or no bar is in view. */
export declare function gradientRange(type: ChartType, candles: readonly Candle[], view: LogicalRange | null): GradientRange | null;
export declare const sameGradientRange: (a: GradientRange | null, b: GradientRange | null) => boolean;
/** The color of the line at a close; bars out of view take the color of the nearer end. */
export declare function gradientColor(close: number, { low, high }: GradientRange): string;
