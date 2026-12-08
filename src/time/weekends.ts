import type {
  IPrimitivePaneView,
  ISeriesPrimitive,
  SeriesAttachedParameter,
  Time,
} from 'lightweight-charts';
import { hidesWeekends } from './barTime';
import { DAY_SECONDS, toTime } from './time';
import { localClock } from './timeZone';

/** 1970-01-01 was a Thursday, so day 0 is weekday 4 (0 is Sunday). */
const THURSDAY = 4;

/** Whether a bar opens on a Saturday or a Sunday, in UTC. */
export function isWeekend(time: number): boolean {
  const weekday = (Math.floor(time / DAY_SECONDS) + THURSDAY) % 7;
  return weekday === 0 || weekday === 6;
}

/**
 * Runs of weekend bars as [first, last] indexes, by the days of the display
 * zone; a daily bar is a UTC day in every zone. Weekly charts have none,
 * since every bar covers a whole week.
 */
export function weekendRuns(
  times: readonly number[],
  barSeconds: number,
  timeZone: string,
): [number, number][] {
  if (!hidesWeekends(barSeconds)) return [];
  const clock =
    barSeconds < DAY_SECONDS ? localClock(timeZone) : (time: number) => time;
  const runs: [number, number][] = [];
  times.forEach((time, index) => {
    if (!isWeekend(clock(time))) return;
    const last = runs.at(-1);
    if (last && last[1] === index - 1) last[1] = index;
    else runs.push([index, index]);
  });
  return runs;
}

/** The bars without the weekend ones; weekly bars all stay. */
export function withoutWeekends<T extends { time: number }>(
  bars: T[],
  barSeconds: number,
): T[] {
  return hidesWeekends(barSeconds)
    ? bars.filter((bar) => !isWeekend(bar.time))
    : bars;
}

/** A weekend: the bar before it, its first and last bar, and the bar after it. */
interface Span {
  before: number | undefined;
  first: number;
  last: number;
  after: number | undefined;
}

/** The span of a run of weekend bars, or none when its bars are missing. */
function spanOf(times: readonly number[], first: number, last: number): Span[] {
  const firstTime = times[first];
  const lastTime = times[last];
  if (firstTime === undefined || lastTime === undefined) return [];
  return [
    {
      before: times[first - 1],
      first: firstTime,
      last: lastTime,
      after: times[last + 1],
    },
  ];
}

/** Shaded background behind the weekend bars, below everything else. */
export class WeekendsPrimitive implements ISeriesPrimitive<Time> {
  private params: SeriesAttachedParameter<Time> | null = null;
  private spans: Span[] = [];
  private color = 'rgba(41, 98, 255, 0.08)';
  private visible = false;
  private readonly paneView: IPrimitivePaneView = {
    zOrder: () => 'bottom',
    renderer: () => ({
      draw: (target) =>
        target.useMediaCoordinateSpace(({ context, mediaSize }) =>
          this.draw(context, mediaSize.height),
        ),
    }),
  };

  attached(params: SeriesAttachedParameter<Time>): void {
    this.params = params;
  }

  detached(): void {
    this.params = null;
  }

  update(patch: { color?: string; visible?: boolean }): void {
    if (patch.color !== undefined) this.color = patch.color;
    if (patch.visible !== undefined) this.visible = patch.visible;
    this.params?.requestUpdate();
  }

  setTimes(
    times: readonly number[],
    barSeconds: number,
    timeZone: string,
  ): void {
    const runs = weekendRuns(times, barSeconds, timeZone);
    this.spans = runs.flatMap(([first, last]) => spanOf(times, first, last));
    this.params?.requestUpdate();
  }

  paneViews(): readonly IPrimitivePaneView[] {
    return this.visible ? [this.paneView] : [];
  }

  private draw(context: CanvasRenderingContext2D, height: number): void {
    const timeScale = this.params?.chart.timeScale();
    if (!timeScale) return;
    const half = timeScale.options().barSpacing / 2;
    const x = (time: number | undefined) =>
      time === undefined ? null : timeScale.timeToCoordinate(toTime(time));
    context.fillStyle = this.color;
    // Edges sit halfway between bars, like the session breaks.
    this.spans.forEach((span) => {
      const first = x(span.first);
      const last = x(span.last);
      if (first === null || last === null) return;
      const before = x(span.before);
      const after = x(span.after);
      const left = before === null ? first - half : (before + first) / 2;
      const right = after === null ? last + half : (last + after) / 2;
      context.fillRect(
        Math.round(left),
        0,
        Math.round(right) - Math.round(left),
        height,
      );
    });
  }
}
