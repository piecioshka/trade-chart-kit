/** Whether a chart can hide weekends: bars of several days cover them anyway. */
export declare const hidesWeekends: (barSeconds: number) => boolean;
/** Open time of the bar `bars` after the one at `last`, on a chart without weekends if asked. */
export declare function timeAfter(last: number, bars: number, barSeconds: number, skipWeekends: boolean): number;
/** How many bars after `last` a later time lies; the reverse of `timeAfter`. */
export declare function barsAfter(last: number, time: number, barSeconds: number, skipWeekends: boolean): number;
/**
 * Start (UNIX seconds) of the bar of `barSeconds` that holds `seconds`. Month
 * bars start on the first of a month, counted from January 1970. Bars of whole
 * weeks start on Monday 00:00 UTC, not on the Thursday that plain division by
 * the epoch would give; every other bar counts from the epoch.
 */
export declare function barStart(seconds: number, barSeconds: number): number;
/** When the bar that opens at `open` ends: a month bar on the first of a month, any other one `barSeconds` later. */
export declare function barEnd(open: number, barSeconds: number): number;
/** Open time of the bar after the one that holds `seconds`. */
export declare function nextBarStart(seconds: number, barSeconds: number): number;
