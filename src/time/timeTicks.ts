import { barsAfter, timeAfter } from './barTime';
import { formatDateTime, localSeconds } from './timeZone';
import { DAY_SECONDS } from './time';

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const MONTH = 30 * DAY_SECONDS;
const YEAR = 12 * MONTH;

/** Labels the scale aims for, whatever the zoom; round steps make it 10 or a few more. */
const LABELS = 12;
/** Distances between labels; months and years count as whole ones. */
const STEPS = [
  ...[1, 2, 5, 10, 15, 30].map((count) => count * MINUTE),
  ...[1, 2, 3, 4, 6, 12].map((count) => count * HOUR),
  ...[1, 2, 5, 7, 14].map((count) => count * DAY_SECONDS),
  ...[1, 2, 4, 6].map((count) => count * MONTH),
  ...[1, 2, 5, 10].map((count) => count * YEAR),
];

/** What a label names, from the least to the most important. */
export const TICK_RANKS = { time: 0, day: 1, month: 2, year: 3 } as const;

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

/** The step that gives the count of labels closest to the wanted one. */
function stepFor(seconds: number): number {
  const distance = (step: number) => Math.abs(Math.log(step / seconds));
  return STEPS.reduce((best, step) =>
    distance(step) < distance(best) ? step : best,
  );
}

/** Round hours of a short step between two local times. */
function hourly(start: number, stop: number, step: number): number[] {
  const found: number[] = [];
  for (let at = Math.ceil(start / step) * step; at <= stop; at += step)
    found.push(at);
  return found;
}

/** Days of one month that are `every` days apart; the last one keeps away from the next month's. */
function daysOf(first: number, month: number, year: number, every: number) {
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const found: number[] = [];
  for (let day = 0; day < days - every / 2; day += every)
    found.push(first + day * DAY_SECONDS);
  return found;
}

/** Moments `step` apart between two local times, on round hours, days or months. */
function boundaries(start: number, stop: number, step: number): number[] {
  if (step < DAY_SECONDS) return hourly(start, stop, step);
  const found: number[] = [];
  const date = new Date(start * 1000);
  const year = date.getUTCFullYear();
  for (let month = date.getUTCMonth(); ; month += 1) {
    const first = Date.UTC(year, month, 1) / 1000;
    if (first > stop) return found;
    if (step < MONTH)
      found.push(...daysOf(first, month, year, step / DAY_SECONDS));
    else if ((year * 12 + month) % (step / MONTH) === 0) found.push(first);
  }
}

function rankOf(local: number): number {
  const date = new Date(local * 1000);
  if (local % DAY_SECONDS !== 0) return TICK_RANKS.time;
  if (date.getUTCDate() !== 1) return TICK_RANKS.day;
  return date.getUTCMonth() === 0 ? TICK_RANKS.year : TICK_RANKS.month;
}

/** First bar at or after a time, counted on past the newest one. */
function barAt(
  { times, barSeconds, skipWeekends }: TimeTicksInput,
  time: number,
): number {
  const last = times.length - 1;
  const newest = times[last] ?? 0;
  if (time > newest)
    return last + Math.ceil(barsAfter(newest, time, barSeconds, skipWeekends));
  let low = 0;
  let high = last;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if ((times[middle] ?? 0) < time) low = middle + 1;
    else high = middle;
  }
  return low;
}

/**
 * Labels of the time scale: about a dozen round moments, evenly spread, also right
 * of the newest bar, where the library has none.
 */
export function timeTicks(input: TimeTicksInput): TimeTick[] {
  const { times, barSeconds, skipWeekends, months, timeZone } = input;
  const last = times.length - 1;
  const newest = times[last];
  const from = Math.max(0, Math.ceil(input.from));
  const to = Math.floor(input.to);
  if (newest === undefined || to < from) return [];
  const timeOf = (logical: number) =>
    times[logical] ??
    timeAfter(newest, logical - last, barSeconds, skipWeekends);
  const span =
    (input.to - input.from) * barSeconds * (skipWeekends ? 7 / 5 : 1);
  const step = stepFor(
    Math.max(barSeconds, span / Math.max(1, Math.min(LABELS, input.fits))),
  );
  const start = localSeconds(timeOf(from), timeZone);
  const stop = localSeconds(timeOf(to), timeZone);
  const offset = start - timeOf(from);
  const ticks = new Map<number, TimeTick>();
  boundaries(start, stop, step).forEach((local) => {
    if (local < start || local > stop) return;
    // The zone's offset on that day: clocks may change within the view.
    const guess = local - offset;
    const logical = barAt(
      input,
      local - (localSeconds(guess, timeZone) - guess),
    );
    const rank = rankOf(local);
    // Moments in a gap fall on one bar; the most important names it.
    const taken = ticks.get(logical);
    if (logical > to || (taken && taken.rank >= rank)) return;
    const iso = formatDateTime(timeOf(logical), timeZone);
    const date = new Date(local * 1000);
    const text = [
      iso.slice(11, 16),
      String(Number(iso.slice(8, 10))),
      months[date.getUTCMonth()] ?? iso.slice(0, 7),
      String(date.getUTCFullYear()),
    ][rank];
    ticks.set(logical, { logical, rank, text: text ?? '' });
  });
  return [...ticks.values()].sort((a, b) => a.logical - b.logical);
}

/** Changes with everything `timeTicks` depends on. */
export const ticksKey = (input: TimeTicksInput): string =>
  [
    input.timeZone,
    input.times.length,
    input.times[0],
    input.times.at(-1),
    Math.ceil(input.from),
    Math.floor(input.to),
    Math.round(input.to - input.from),
    input.barSeconds,
    input.skipWeekends,
    input.months[0],
    input.fits,
  ].join();
