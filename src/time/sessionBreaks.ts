import type {
  IPrimitivePaneView,
  ISeriesPrimitive,
  SeriesAttachedParameter,
  Time,
} from 'lightweight-charts';
import { dashPattern } from '../render/dash';
import type { LineDash } from '../types';
import { DAY_SECONDS, toTime } from './time';
import { localClock } from './timeZone';
import { isWeekend } from './weekends';

/**
 * Whether a chart has session breaks: only intraday ones, since a daily or
 * longer bar covers a whole session.
 */
export function hasSessionBreaks(barSeconds: number): boolean {
  return barSeconds < DAY_SECONDS;
}

/**
 * Indexes of bars that open a new session, which is a new day in the display
 * zone. Hidden weekends are cut by UTC days, so a few bars of a local Saturday
 * or Sunday can stay; they get no break of their own.
 */
export function sessionBreakIndexes(
  times: readonly number[],
  barSeconds: number,
  timeZone: string,
  skipWeekends = false,
): number[] {
  if (!hasSessionBreaks(barSeconds)) return [];
  const clock = localClock(timeZone);
  const local = times.map(clock);
  const session = (time: number) => Math.floor(time / DAY_SECONDS);
  return local.flatMap((time, index) => {
    const previous = local[index - 1];
    return previous !== undefined &&
      session(previous) !== session(time) &&
      !(skipWeekends && isWeekend(time))
      ? [index]
      : [];
  });
}

/** Dashed vertical lines between sessions, behind the candles. */
export class SessionBreaksPrimitive implements ISeriesPrimitive<Time> {
  private params: SeriesAttachedParameter<Time> | null = null;
  /** Open times of the last bar of a session and the first bar of the next. */
  private pairs: [number, number][] = [];
  private color = '#888888';
  private visible = false;
  private dash: LineDash = 'dashed';
  private width = 1;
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

  update(patch: {
    color?: string;
    visible?: boolean;
    dash?: LineDash;
    width?: number;
  }): void {
    if (patch.color !== undefined) this.color = patch.color;
    if (patch.width !== undefined) this.width = patch.width;
    if (patch.dash !== undefined) this.dash = patch.dash;
    if (patch.visible !== undefined) this.visible = patch.visible;
    this.params?.requestUpdate();
  }

  setBreaks(
    times: readonly number[],
    barSeconds: number,
    timeZone: string,
    skipWeekends: boolean,
  ): void {
    this.pairs = sessionBreakIndexes(
      times,
      barSeconds,
      timeZone,
      skipWeekends,
    ).flatMap((index): [number, number][] => {
      const before = times[index - 1];
      const after = times[index];
      return before === undefined || after === undefined
        ? []
        : [[before, after]];
    });
    this.params?.requestUpdate();
  }

  paneViews(): readonly IPrimitivePaneView[] {
    return this.visible ? [this.paneView] : [];
  }

  private draw(context: CanvasRenderingContext2D, height: number): void {
    const timeScale = this.params?.chart.timeScale();
    if (!timeScale) return;
    context.strokeStyle = this.color;
    context.lineWidth = this.width;
    context.setLineDash(dashPattern(this.dash, this.width));
    context.lineCap = 'round';
    // Halfway between the two bars; logical coordinates come back as 0 in this chart version.
    this.pairs.forEach(([before, after]) => {
      const left = timeScale.timeToCoordinate(toTime(before));
      const right = timeScale.timeToCoordinate(toTime(after));
      if (left === null || right === null) return;
      const x = (left + right) / 2;
      context.beginPath();
      context.moveTo(Math.round(x) + 0.5, 0);
      context.lineTo(Math.round(x) + 0.5, height);
      context.stroke();
    });
  }
}
