import { DAY_SECONDS } from './time';

const pad = (value: number) => String(value).padStart(2, '0');

const formatters = new Map<string, Intl.DateTimeFormat>();

interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}

/** Wall-clock parts of a moment in an IANA time zone. */
function zonedParts(utcSeconds: number, timeZone: string): ZonedParts {
  let format = formatters.get(timeZone);
  if (!format) {
    format = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
    });
    formatters.set(timeZone, format);
  }
  const parts = Object.fromEntries(
    format
      .formatToParts(new Date(utcSeconds * 1000))
      .map((part) => [part.type, Number(part.value)]),
  );
  return {
    year: parts.year ?? 1970,
    month: parts.month ?? 1,
    day: parts.day ?? 1,
    hour: parts.hour ?? 0,
    minute: parts.minute ?? 0,
  };
}

/** A moment as if the zone's clock showed UTC, to find its round hours and days. */
export function localSeconds(utcSeconds: number, timeZone: string): number {
  const { year, month, day, hour, minute } = zonedParts(utcSeconds, timeZone);
  return Date.UTC(year, month - 1, day, hour, minute) / 1000;
}

/** Offset of the zone from UTC at a moment, in seconds (east is positive). */
export function zoneOffsetSeconds(
  utcSeconds: number,
  timeZone: string,
): number {
  // Whole minutes only, so the seconds of the moment do not matter.
  const whole = Math.floor(utcSeconds / 60) * 60;
  return localSeconds(whole, timeZone) - whole;
}

/** UTC seconds of the local midnight that starts the day holding a moment. */
export function localDayStart(utcSeconds: number, timeZone: string): number {
  const local = localSeconds(utcSeconds, timeZone);
  const midnight = Math.floor(local / DAY_SECONDS) * DAY_SECONDS;
  // The offset on that day may differ from the moment's own after a clock change.
  const guess = midnight - zoneOffsetSeconds(utcSeconds, timeZone);
  return midnight - zoneOffsetSeconds(guess, timeZone);
}

/**
 * `localSeconds` for many moments at once: the zone is asked once per UTC day,
 * and for every moment only on the days its clock changes.
 */
export function localClock(timeZone: string): (utcSeconds: number) => number {
  const offsets = new Map<number, number | null>();
  const offsetAt = (time: number) => localSeconds(time, timeZone) - time;
  return (time) => {
    const start = Math.floor(time / DAY_SECONDS) * DAY_SECONDS;
    let offset = offsets.get(start);
    if (offset === undefined) {
      const atStart = offsetAt(start);
      offset = atStart === offsetAt(start + DAY_SECONDS) ? atStart : null;
      offsets.set(start, offset);
    }
    return offset === null ? localSeconds(time, timeZone) : time + offset;
  };
}

/** `YYYY-MM-DD` in the zone. */
export function formatDate(utcSeconds: number, timeZone: string): string {
  const { year, month, day } = zonedParts(utcSeconds, timeZone);
  return `${year}-${pad(month)}-${pad(day)}`;
}

/** `YYYY-MM-DD HH:mm` (24 h) in the zone. */
export function formatDateTime(utcSeconds: number, timeZone: string): string {
  const { hour, minute } = zonedParts(utcSeconds, timeZone);
  return `${formatDate(utcSeconds, timeZone)} ${pad(hour)}:${pad(minute)}`;
}
