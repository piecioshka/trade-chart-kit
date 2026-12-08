import { MONTH_SECONDS } from './timeframes';
import { DAY_SECONDS } from './time';

const WEEK = 7 * DAY_SECONDS;
/** 1970-01-01 was a Thursday; weekly bars of the exchanges open on Monday. */
const MONDAY_OFFSET = 4 * DAY_SECONDS;
const WORK_WEEK = 5 * DAY_SECONDS;

/** Seconds of weekdays (UTC) up to a moment; they stand still over a weekend. */
function weekdaySeconds(time: number): number {
  const since = time - MONDAY_OFFSET;
  const weeks = Math.floor(since / WEEK);
  return weeks * WORK_WEEK + Math.min(since - weeks * WEEK, WORK_WEEK);
}

/** Whether bars of this length are calendar months (or several of them). */
const isMonthly = (barSeconds: number): boolean =>
  barSeconds >= MONTH_SECONDS && barSeconds % MONTH_SECONDS === 0;

/** Whether a chart can hide weekends: bars of several days cover them anyway. */
export const hidesWeekends = (barSeconds: number): boolean =>
  barSeconds <= DAY_SECONDS;

/** Months since January 1970 of the month that holds `time`. */
function monthIndex(time: number): number {
  const date = new Date(time * 1000);
  return date.getUTCFullYear() * 12 - 1970 * 12 + date.getUTCMonth();
}

/** First second of the month at an index counted from January 1970. */
function monthOpen(index: number): number {
  return Date.UTC(1970, index, 1) / 1000;
}

/** Months of a time with the part of the month passed as a fraction. */
function monthsAt(time: number): number {
  const index = monthIndex(time);
  const open = monthOpen(index);
  return index + (time - open) / (monthOpen(index + 1) - open);
}

/** Open time of the bar `bars` after the one at `last`, on a chart without weekends if asked. */
export function timeAfter(
  last: number,
  bars: number,
  barSeconds: number,
  skipWeekends: boolean,
): number {
  if (isMonthly(barSeconds)) {
    const months = monthsAt(last) + (bars * barSeconds) / MONTH_SECONDS;
    const index = Math.floor(months);
    const open = monthOpen(index);
    return open + (months - index) * (monthOpen(index + 1) - open);
  }
  if (!skipWeekends) return last + bars * barSeconds;
  const seconds = weekdaySeconds(last) + bars * barSeconds;
  const weeks = Math.floor(seconds / WORK_WEEK);
  return MONDAY_OFFSET + weeks * WEEK + (seconds - weeks * WORK_WEEK);
}

/** How many bars after `last` a later time lies; the reverse of `timeAfter`. */
export function barsAfter(
  last: number,
  time: number,
  barSeconds: number,
  skipWeekends: boolean,
): number {
  if (isMonthly(barSeconds))
    return ((monthsAt(time) - monthsAt(last)) * MONTH_SECONDS) / barSeconds;
  const elapsed = skipWeekends
    ? weekdaySeconds(time) - weekdaySeconds(last)
    : time - last;
  return elapsed / barSeconds;
}

/**
 * Start (UNIX seconds) of the bar of `barSeconds` that holds `seconds`. Month
 * bars start on the first of a month, counted from January 1970. Bars of whole
 * weeks start on Monday 00:00 UTC, not on the Thursday that plain division by
 * the epoch would give; every other bar counts from the epoch.
 */
export function barStart(seconds: number, barSeconds: number): number {
  if (isMonthly(barSeconds)) {
    const months = barSeconds / MONTH_SECONDS;
    return monthOpen(Math.floor(monthIndex(seconds) / months) * months);
  }
  const offset = barSeconds % WEEK === 0 ? MONDAY_OFFSET : 0;
  return Math.floor((seconds - offset) / barSeconds) * barSeconds + offset;
}

/** When the bar that opens at `open` ends: a month bar on the first of a month, any other one `barSeconds` later. */
export function barEnd(open: number, barSeconds: number): number {
  if (!isMonthly(barSeconds)) return open + barSeconds;
  return monthOpen(monthIndex(open) + barSeconds / MONTH_SECONDS);
}

/** Open time of the bar after the one that holds `seconds`. */
export function nextBarStart(seconds: number, barSeconds: number): number {
  return barEnd(barStart(seconds, barSeconds), barSeconds);
}
