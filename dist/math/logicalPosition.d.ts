import type { Logical } from 'lightweight-charts';
/** The part of a time scale that turns bar indexes into pixels and back. */
interface BarScale {
    logicalToCoordinate(logical: Logical): number | null;
    coordinateToLogical(x: number): number | null;
}
/**
 * Pixel of a bar index, also between two bars: the time scale itself places
 * whole bars only and puts any fraction at 0.
 */
export declare function logicalToX(scale: BarScale, logical: number): number | null;
/** Bar index under a pixel with its fraction, which the time scale rounds away. */
export declare function xToLogical(scale: BarScale, x: number): number | null;
export {};
