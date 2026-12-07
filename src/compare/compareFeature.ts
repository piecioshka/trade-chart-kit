import {
  LineSeries,
  type IChartApi,
  type ISeriesApi,
  type MouseEventParams,
} from 'lightweight-charts';
import type {
  CandlesKind,
  ChartExtensions,
  TradeChartEvents,
} from '../core/types';
import { timeToSeconds } from '../math/chartControllerMath';
import { toTime } from '../time/time';
import {
  alignCompare,
  changeInView,
  tickPoint,
  updateFrom,
  type Point,
} from './compare';
import type { CompareEntry } from './types';

export interface CompareFeatureOptions {
  extensions: Pick<ChartExtensions, 'chart' | 'candles'>;
  events(): Pick<TradeChartEvents, 'onCompareChange'>;
}

interface CompareLine {
  series: ISeriesApi<'Line'>;
  color: string;
  /** What the series shows: the closes on the chart's own bar times. */
  points: Point[];
}

/** Puts `next` on a series that shows `shown`: the changed tail only, or all of it. */
function writePoints(
  series: ISeriesApi<'Line'>,
  shown: readonly Point[],
  next: readonly Point[],
): void {
  const from = updateFrom(shown, next);
  if (from === null) {
    series.setData(
      next.map((point) => ({ time: toTime(point.time), value: point.value })),
    );
    return;
  }
  if (from < 0) return;
  for (const point of next.slice(from))
    series.update({ time: toTime(point.time), value: point.value });
}

/**
 * Instruments of the host drawn as lines next to the price, on the same scale. Their points sit
 * on the chart's bars only (see `alignCompare`), or the time scale would grow bars the candles
 * lack. Each line counts toward the auto scale. Nothing is drawn until `sync(true)`; the core
 * calls it directly on each change of the bars, the visible range and the crosshair.
 */
export class CompareFeature {
  private entries: readonly CompareEntry[] = [];
  private readonly lines = new Map<string, CompareLine>();
  private enabled = false;
  /** The bar time under the pointer, or null while it is off the bars. */
  private hoveredTime: number | null = null;

  constructor(private readonly options: CompareFeatureOptions) {}

  /** Draws or removes everything; true when the state changed. */
  sync(enabled: boolean): boolean {
    if (enabled === this.enabled) return false;
    this.enabled = enabled;
    if (enabled) {
      this.syncLines();
      return true;
    }
    this.clearLines();
    this.hoveredTime = null;
    return true;
  }

  /** The host's entries; a hidden one stays in the list but draws nothing and reports nothing. */
  setCompare(entries: readonly CompareEntry[]): void {
    this.entries = entries;
    if (this.enabled) this.syncLines();
  }

  /**
   * New bars of the core: a tick moves only the last point of each line, any other change takes
   * the full pass. Nothing while off.
   */
  candlesChanged(kind: CandlesKind): void {
    if (!this.enabled) return;
    const last = this.options.extensions.candles().at(-1);
    if (kind === 'tick' && last) this.tickLines(last.time);
    else this.syncLines();
  }

  /** Each line is measured from the first bar in view. */
  rangeChanged(): void {
    if (this.enabled) this.emit();
  }

  /** Each line is measured up to the bar under the pointer. */
  crosshairMoved(param: MouseEventParams): void {
    if (!this.enabled) return;
    const time = timeToSeconds(param.time);
    const hovered = time !== null && param.point ? time : null;
    if (hovered === this.hoveredTime) return;
    this.hoveredTime = hovered;
    this.emit();
  }

  /** The closes of the drawn lines on the loaded bars; none while off. */
  comparedCloses(): { key: string; points: Point[] }[] {
    return [...this.lines].map(([key, line]) => ({
      key,
      points: line.points.map((point) => ({ ...point })),
    }));
  }

  private chart(): IChartApi {
    return this.options.extensions.chart;
  }

  private clearLines(): void {
    for (const line of this.lines.values())
      this.chart().removeSeries(line.series);
    this.lines.clear();
  }

  private syncLines(): void {
    const drawn = this.entries.filter((entry) => !entry.hidden);
    const keys = new Set(drawn.map((entry) => entry.key));
    for (const [key, line] of [...this.lines]) {
      if (!keys.has(key)) {
        this.chart().removeSeries(line.series);
        this.lines.delete(key);
      }
    }
    const times = this.options.extensions.candles().map(({ time }) => time);
    for (const entry of drawn) {
      const line = this.line(entry);
      const points = alignCompare(entry.candles, times);
      writePoints(line.series, line.points, points);
      line.points = points;
    }
    this.emit();
  }

  /** A line with no point on the live bar takes the full pass. */
  private tickLines(lastTime: number): void {
    const drawn = this.entries.filter((entry) => !entry.hidden);
    for (const entry of drawn) {
      const line = this.lines.get(entry.key);
      const point = line && tickPoint(line.points, entry.candles, lastTime);
      if (!line || !point) {
        this.syncLines();
        return;
      }
      if (line.points.at(-1)?.value !== point.value) {
        line.series.update({ time: toTime(point.time), value: point.value });
        line.points[line.points.length - 1] = point;
      }
    }
    this.emit();
  }

  private line(entry: CompareEntry): CompareLine {
    const existing = this.lines.get(entry.key);
    if (existing) {
      if (existing.color !== entry.color) {
        existing.series.applyOptions({ color: entry.color });
        existing.color = entry.color;
      }
      return existing;
    }
    const line: CompareLine = {
      series: this.chart().addSeries(LineSeries, {
        color: entry.color,
        lineWidth: 2,
        priceLineVisible: false,
        lastValueVisible: true,
      }),
      color: entry.color,
      points: [],
    };
    this.lines.set(entry.key, line);
    return line;
  }

  /** The change of each drawn line as the chart's percent scale shows it. */
  private changes(): Record<string, number> {
    const candles = this.options.extensions.candles();
    const range = this.chart().timeScale().getVisibleLogicalRange();
    const index = Math.min(
      Math.max(0, Math.floor(range?.from ?? 0)),
      candles.length - 1,
    );
    const firstVisible = candles[index]?.time;
    const changes: Record<string, number> = {};
    for (const [key, line] of this.lines) {
      const change = changeInView(line.points, firstVisible, this.hoveredTime);
      if (change !== null) changes[key] = change;
    }
    return changes;
  }

  private emit(): void {
    this.options.events().onCompareChange?.(this.changes());
  }
}
