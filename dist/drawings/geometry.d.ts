export interface Px {
    x: number;
    y: number;
}
/**
 * Fractional bar index of `time` in `times` (ascending bar opens). Times between bars
 * interpolate, so a drawing made on one timeframe lands in the right place on another;
 * times outside the data extrapolate by the bar length.
 */
export declare function timeToLogical(times: readonly number[], time: number, barSeconds: number, skipWeekends?: boolean): number | null;
/** Open time of the bar at a whole index; the reverse of `timeToLogical`. */
export declare function logicalToTime(times: readonly number[], index: number, barSeconds: number, skipWeekends?: boolean): number | null;
export declare function distance(a: Px, b: Px): number;
export declare function distanceToSegment(point: Px, a: Px, b: Px): number;
export declare function distanceToPolyline(point: Px, points: readonly Px[], closed?: boolean): number;
/** Even-odd ray casting. */
export declare function pointInPolygon(point: Px, polygon: readonly Px[]): boolean;
/** A straight line between two points. */
export type Segment = readonly [Px, Px];
/** The base line runs through the first two points; the parallel line passes through the third. */
export declare function channelLines(a: Px, b: Px, c: Px): {
    base: Segment;
    parallel: Segment;
    middle: Segment;
};
/** Level 1 sits on the first point and level 0 on the second, as in a retracement. */
export declare function fibLevels(startPrice: number, endPrice: number): {
    level: number;
    price: number;
}[];
/** Two wing points of an arrowhead pointing at `tip` from `from`. */
export declare function arrowHead(from: Px, tip: Px, size: number): [Px, Px];
/** Block arrow with its tip on `tip`; `direction` -1 points up, 1 points down. */
export declare function markerPolygon(tip: Px, direction: 1 | -1): Px[];
/** The swing from `a` to `b` projected from `c`: level 1 lands `b - a` away from it. */
export declare function fibExtensionLevels(a: number, b: number, c: number): {
    level: number;
    price: number;
}[];
/**
 * The median runs from `a` through the middle of `b` and `c`; the parallels pass
 * through `b` and `c`. All three go on to the right edge. A median that does not
 * head right keeps its own length, as a line has no right edge to reach.
 */
export declare function pitchforkLines(a: Px, b: Px, c: Px, width: number): {
    median: readonly [Px, Px];
    first: readonly [Px, Px];
    second: readonly [Px, Px];
};
/** Ramer-Douglas-Peucker: the points that keep the path within `tolerance` of the original. */
export declare function simplifyPath(points: readonly Px[], tolerance: number): Px[];
/**
 * Time at a fractional bar index; the reverse of `timeToLogical`, which snapping
 * `coordinateToTime` cannot give for a point between two bars.
 */
export declare function fractionalTime(times: readonly number[], logical: number, barSeconds: number, skipWeekends?: boolean): number | null;
