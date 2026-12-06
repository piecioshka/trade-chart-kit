import type { UTCTimestamp } from 'lightweight-charts';

/** lightweight-charts brands its timestamps; ours are plain seconds. */
export const toTime = (seconds: number): UTCTimestamp =>
  seconds as UTCTimestamp;
