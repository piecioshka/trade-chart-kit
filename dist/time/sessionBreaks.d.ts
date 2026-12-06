import type { IPrimitivePaneView, ISeriesPrimitive, SeriesAttachedParameter, Time } from 'lightweight-charts';
import type { LineDash } from '../types';
/**
 * Whether a chart has session breaks: only intraday ones, since a daily or
 * longer bar covers a whole session.
 */
export declare function hasSessionBreaks(barSeconds: number): boolean;
/**
 * Indexes of bars that open a new session, which is a new day in the display
 * zone. Hidden weekends are cut by UTC days, so a few bars of a local Saturday
 * or Sunday can stay; they get no break of their own.
 */
export declare function sessionBreakIndexes(times: readonly number[], barSeconds: number, timeZone: string, skipWeekends?: boolean): number[];
/** Dashed vertical lines between sessions, behind the candles. */
export declare class SessionBreaksPrimitive implements ISeriesPrimitive<Time> {
    private params;
    /** Open times of the last bar of a session and the first bar of the next. */
    private pairs;
    private color;
    private visible;
    private dash;
    private width;
    private readonly paneView;
    attached(params: SeriesAttachedParameter<Time>): void;
    detached(): void;
    update(patch: {
        color?: string;
        visible?: boolean;
        dash?: LineDash;
        width?: number;
    }): void;
    setBreaks(times: readonly number[], barSeconds: number, timeZone: string, skipWeekends: boolean): void;
    paneViews(): readonly IPrimitivePaneView[];
    private draw;
}
