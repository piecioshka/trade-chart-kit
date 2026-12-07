import type { MouseEventParams } from 'lightweight-charts';
import { xToLogical } from '../math/logicalPosition';
import { barEnd } from '../time/barTime';
import type { Candle } from '../types';
import type { DrawingToolsOptions } from './drawingToolsTypes';
import { fractionalTime, type Px } from './geometry';
import { snapPrice } from './magnet';
import type { DrawingPoint } from './model';

/** How far, in pixels, the drawing magnet reaches for a bar's open, high, low or close. */
const MAGNET_PX = 30;

/** The modifier keys that flip the drawing magnet. */
export interface MagnetKeys {
  metaKey: boolean;
  ctrlKey: boolean;
}

/**
 * Pixels of the main pane and the chart points under them, for the tools: the hit test, the
 * bars and the drawing magnet.
 */
export class ChartPoints {
  constructor(private readonly options: DrawingToolsOptions) {}

  /** The chart point under a crosshair event of the main pane, or null. */
  pointAt(param: MouseEventParams): DrawingPoint | null {
    if (!param.point || (param.paneIndex ?? 0) !== 0) return null;
    return this.pointAtCoordinate(param.point.x, param.point.y);
  }

  /** Chart point under pane coordinates of the main pane, or null outside it. */
  pointAtCoordinate(x: number, y: number): DrawingPoint | null {
    const { priceAt, timeAt } = this.options.extensions;
    const price = priceAt(x, y);
    if (price === null) return null;
    // Right of the newest bar the core counts bars on, past hidden weekends too.
    const time = timeAt(x);
    return time === null ? null : { time, price };
  }

  /** The drawing under a point of the main pane, or null. */
  hitAt(x: number, y: number): string | null {
    if (this.options.extensions.priceAt(x, y) === null) return null;
    return this.options.primitive()?.hitTest(x, y)?.externalId ?? null;
  }

  /** A client point in pixels from the top-left corner of the chart element. */
  localPoint(event: MouseEvent): { x: number; y: number } {
    const bounds = this.options.extensions.chart
      .chartElement()
      .getBoundingClientRect();
    return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  }

  /** The y of a price on the main pane, or null. */
  priceY(price: number): number | null {
    return this.options.extensions.priceSeries().priceToCoordinate(price);
  }

  candles(): readonly Candle[] {
    return this.options.extensions.candles();
  }

  /**
   * A point moved to the open, high, low or close of its bar when the drawing
   * magnet is on; Cmd or Ctrl held turns it the other way around.
   */
  magnetized(point: DrawingPoint, keys?: MagnetKeys): DrawingPoint {
    const flipped = keys?.metaKey === true || keys?.ctrlKey === true;
    if (this.options.state().magnet === flipped) return point;
    const candle = this.candleAt(point.time);
    const y = this.priceY(point.price);
    if (!candle || y === null) return point;
    const price = snapPrice(
      point.price,
      candle,
      (level) => {
        const levelY = this.priceY(level);
        return levelY === null ? Infinity : Math.abs(levelY - y);
      },
      MAGNET_PX,
    );
    return { time: point.time, price };
  }

  /** Chart points of pixels; between two bars a point keeps its fractional bar. */
  strokePoints(pixels: Px[], times: number[]): DrawingPoint[] {
    const timeScale = this.options.extensions.chart.timeScale();
    const series = this.options.extensions.priceSeries();
    const { barSeconds, skipWeekends } = this.options.state();
    return pixels.flatMap(({ x, y }) => {
      const logical = xToLogical(timeScale, x);
      const price = series.coordinateToPrice(y);
      const time =
        logical === null
          ? null
          : fractionalTime(times, logical, barSeconds, skipWeekends);
      return time === null || price === null ? [] : [{ time, price }];
    });
  }

  /** The window of the chart, for the listeners of a press held outside it. */
  window(): Window | null {
    return this.options.extensions.container.ownerDocument.defaultView;
  }

  /** The bar a time falls in or opens at, or null before the first one. */
  private candleAt(time: number): Candle | null {
    const candles = this.candles();
    let low = 0;
    let high = candles.length - 1;
    let found: Candle | null = null;
    while (low <= high) {
      const middle = Math.floor((low + high) / 2);
      const candle = candles[middle];
      if (!candle) break;
      if (candle.time <= time) {
        found = candle;
        low = middle + 1;
      } else high = middle - 1;
    }
    // Right of the newest bar, or in a gap, there is nothing to snap to.
    return found && time < barEnd(found.time, this.options.state().barSeconds)
      ? found
      : null;
  }
}
