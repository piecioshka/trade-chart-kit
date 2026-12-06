import type { IPrimitivePaneView, ISeriesPrimitive, SeriesAttachedParameter, Time } from 'lightweight-charts';
/** Whether a bar opens on a Saturday or a Sunday, in UTC. */
export declare function isWeekend(time: number): boolean;
/**
 * Runs of weekend bars as [first, last] indexes, by the days of the display
 * zone; a daily bar is a UTC day in every zone. Weekly charts have none,
 * since every bar covers a whole week.
 */
export declare function weekendRuns(times: readonly number[], barSeconds: number, timeZone: string): [number, number][];
/** The bars without the weekend ones; weekly bars all stay. */
export declare function withoutWeekends<T extends {
    time: number;
}>(bars: T[], barSeconds: number): T[];
/** Shaded background behind the weekend bars, below everything else. */
export declare class WeekendsPrimitive implements ISeriesPrimitive<Time> {
    private params;
    private spans;
    private color;
    private visible;
    private readonly paneView;
    attached(params: SeriesAttachedParameter<Time>): void;
    detached(): void;
    update(patch: {
        color?: string;
        visible?: boolean;
    }): void;
    setTimes(times: readonly number[], barSeconds: number, timeZone: string): void;
    paneViews(): readonly IPrimitivePaneView[];
    private draw;
}
