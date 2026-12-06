/** What a label names, from the least to the most important. */
export declare const TICK_RANKS: {
    readonly time: 0;
    readonly day: 1;
    readonly month: 2;
    readonly year: 3;
};
export interface TimeTick {
    /** Bar index; past the newest bar it counts on. */
    logical: number;
    rank: number;
    text: string;
}
export interface TimeTicksInput {
    /** Open times of the bars, oldest first. */
    times: readonly number[];
    /** Visible bar indexes; they may reach past both ends. */
    from: number;
    to: number;
    barSeconds: number;
    skipWeekends: boolean;
    /** IANA time zone the labels are written in. */
    timeZone: string;
    /** Short names, January first. */
    months: readonly string[];
    /** The most labels that fit. */
    fits: number;
}
/**
 * Labels of the time scale: about a dozen round moments, evenly spread, also right
 * of the newest bar, where the library has none.
 */
export declare function timeTicks(input: TimeTicksInput): TimeTick[];
/** Changes with everything `timeTicks` depends on. */
export declare const ticksKey: (input: TimeTicksInput) => string;
