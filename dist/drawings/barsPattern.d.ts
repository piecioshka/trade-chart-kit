import type { Candle } from '../types';
import { type Px } from './geometry';
import type { BarsMode, DrawingPoint, PatternBar } from './model';
/** Fewer bars are no pattern. */
export declare const PATTERN_MIN_BARS = 2;
export interface BarsPattern {
    /** First bar at the top and last bar at the bottom of the copied bars. */
    points: [DrawingPoint, DrawingPoint];
    bars: PatternBar[];
}
/** Copies the bars between two times, in either order; null when there are too few. */
export declare function copyBars(candles: readonly Candle[], a: number, b: number): BarsPattern | null;
export declare const isLineMode: (mode: BarsMode) => boolean;
/**
 * Pixels of every bar, spread evenly between the two corners. The first corner
 * stands for the highest price, so corners the other way around draw the
 * pattern mirrored or flipped.
 */
export declare function placeBars(bars: readonly PatternBar[], mode: BarsMode, [a, b]: readonly DrawingPoint[], [from, to]: readonly Px[], priceToY: (price: number) => number | null): {
    x: number;
    from: number;
    to: number;
}[];
/**
 * Points moved by whole bars rather than by time, so a pattern keeps its width
 * over a closed market and past the newest bar.
 */
export declare function moveByBars(original: readonly DrawingPoint[], start: DrawingPoint, current: DrawingPoint, times: readonly number[], barSeconds: number, skipWeekends: boolean): DrawingPoint[];
/** The same corners with their times swapped, which draws the bars right to left. */
export declare const mirrorPoints: ([a, b,]: readonly DrawingPoint[]) => DrawingPoint[];
/** The same corners with their prices swapped, which draws the bars upside down. */
export declare const flipPoints: ([a, b]: readonly DrawingPoint[]) => DrawingPoint[];
