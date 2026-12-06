import type { ISeriesPrimitive, ISeriesPrimitiveAxisView, SeriesAttachedParameter, Time } from 'lightweight-charts';
/** A place right of the newest bar, where the time scale has no bars. */
export interface FuturePoint {
    /** Open time of the newest bar. */
    last: number;
    /** Whole bars after it. */
    bars: number;
    text: string;
}
/**
 * The crosshair's label on the time scale past the newest bar. The chart draws
 * its own label only over bars.
 */
export declare class FutureTimeLabel implements ISeriesPrimitive<Time> {
    private params;
    private point;
    private background;
    private readonly views;
    attached(params: SeriesAttachedParameter<Time>): void;
    detached(): void;
    setBackground(color: string): void;
    setPoint(point: FuturePoint | null): void;
    timeAxisViews(): readonly ISeriesPrimitiveAxisView[];
    private coordinate;
}
