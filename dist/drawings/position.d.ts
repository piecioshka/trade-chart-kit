import type { Candle } from '../types';
import type { DrawingKind, DrawingPoint } from './model';
/** Bars a new position spans from its entry to its right edge. */
export declare const POSITION_BARS = 20;
export type PositionKind = 'long' | 'short';
export declare const isPositionKind: (kind: DrawingKind) => kind is PositionKind;
export interface PositionStats {
    reward: number;
    risk: number;
    rewardPercent: number;
    riskPercent: number;
    ratio: number;
}
/** Average high-low range of the last 14 bars (fewer when there are fewer); never 0. */
export declare function averageRange(candles: readonly Candle[], price: number): number;
/** `[entry, target, stop]` for a click at `at`; `stop.time` is not used. */
export declare function positionPoints(kind: PositionKind, at: DrawingPoint, range: number, barSeconds: number, skipWeekends: boolean): DrawingPoint[];
export declare function positionStats(points: readonly DrawingPoint[]): PositionStats;
/**
 * Points a drawing may have: the target and the stop of a position never cross
 * its entry, and the right edge never passes the left one.
 */
export declare function constrainPoints(kind: DrawingKind, points: DrawingPoint[]): DrawingPoint[];
