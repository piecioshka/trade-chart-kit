import type { UTCTimestamp } from 'lightweight-charts';
/** lightweight-charts brands its timestamps; ours are plain seconds. */
export declare const toTime: (seconds: number) => UTCTimestamp;
/** Seconds in a day. */
export declare const DAY_SECONDS = 86400;
