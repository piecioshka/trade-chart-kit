import type {
  ISeriesPrimitive,
  ISeriesPrimitiveAxisView,
  SeriesAttachedParameter,
  Time,
} from 'lightweight-charts';
import { labelTextColor } from './barCountdown';
import { toTime } from '../time/time';

/** A place right of the newest bar, where the time scale has no bars. */
export interface FuturePoint {
  /** Open time of the newest bar. */
  last: number;
  /** Whole bars after it. */
  bars: number;
  text: string;
}

/**
 * The crosshair's label on the time scale past the newest bar. The chart draws
 * its own label only over bars.
 */
export class FutureTimeLabel implements ISeriesPrimitive<Time> {
  private params: SeriesAttachedParameter<Time> | null = null;
  private point: FuturePoint | null = null;
  private background = '#4c525e';
  private readonly views: readonly ISeriesPrimitiveAxisView[] = [
    {
      coordinate: () => this.coordinate() ?? 0,
      text: () => this.point?.text ?? '',
      textColor: () => labelTextColor(this.background),
      backColor: () => this.background,
      visible: () => this.coordinate() !== null,
    },
  ];

  attached(params: SeriesAttachedParameter<Time>): void {
    this.params = params;
  }

  detached(): void {
    this.params = null;
  }

  setBackground(color: string): void {
    this.background = color;
    this.params?.requestUpdate();
  }

  setPoint(point: FuturePoint | null): void {
    const shown = this.point;
    if (
      shown?.last === point?.last &&
      shown?.bars === point?.bars &&
      shown?.text === point?.text
    )
      return;
    this.point = point;
    this.params?.requestUpdate();
  }

  timeAxisViews(): readonly ISeriesPrimitiveAxisView[] {
    return this.views;
  }

  private coordinate(): number | null {
    const timeScale = this.params?.chart.timeScale();
    if (!timeScale || !this.point) return null;
    const last = timeScale.timeToCoordinate(toTime(this.point.last));
    return last === null
      ? null
      : last + this.point.bars * timeScale.options().barSpacing;
  }
}
