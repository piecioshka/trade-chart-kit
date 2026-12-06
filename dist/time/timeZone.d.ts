/** A moment as if the zone's clock showed UTC, to find its round hours and days. */
export declare function localSeconds(utcSeconds: number, timeZone: string): number;
/** Offset of the zone from UTC at a moment, in seconds (east is positive). */
export declare function zoneOffsetSeconds(utcSeconds: number, timeZone: string): number;
/** UTC seconds of the local midnight that starts the day holding a moment. */
export declare function localDayStart(utcSeconds: number, timeZone: string): number;
/**
 * `localSeconds` for many moments at once: the zone is asked once per UTC day,
 * and for every moment only on the days its clock changes.
 */
export declare function localClock(timeZone: string): (utcSeconds: number) => number;
/** `YYYY-MM-DD` in the zone. */
export declare function formatDate(utcSeconds: number, timeZone: string): string;
/** `YYYY-MM-DD HH:mm` (24 h) in the zone. */
export declare function formatDateTime(utcSeconds: number, timeZone: string): string;
