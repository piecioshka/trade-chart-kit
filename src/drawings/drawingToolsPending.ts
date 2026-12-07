import type { MouseEventParams } from 'lightweight-charts';
import { copyBars } from './barsPattern';
import type { ChartPoints } from './drawingToolsPoints';
import { draft, type PreviewView } from './drawingToolsPreview';
import type { DrawingToolsOptions, Tool } from './drawingToolsTypes';
import {
  KIND_SPECS,
  PATH_MIN_POINTS,
  type DrawingKind,
  type DrawingPoint,
} from './model';
import { averageRange, isPositionKind, positionPoints } from './position';

/** A second click this close to the previous point finishes a path (a double-click). */
const SAME_POINT_PX = 6;

export interface PendingPointsOptions {
  tools: DrawingToolsOptions;
  points: ChartPoints;
  preview: PreviewView;
  tool(): Tool;
}

/**
 * The points placed so far with a drawing tool, the preview that follows the pointer, and the
 * drawing reported once the kind has all its points.
 */
export class PendingPoints {
  private pending: DrawingPoint[] = [];

  constructor(private readonly options: PendingPointsOptions) {}

  /** Adds a clicked point; the last one the kind needs reports the drawing. */
  add(kind: DrawingKind, point: DrawingPoint): void {
    if (this.closesPath(kind, point)) {
      if (this.pending.length >= PATH_MIN_POINTS) this.complete(kind);
      return;
    }
    const last = this.pending.at(-1);
    // The second click waits until there are bars to copy.
    if (kind === 'barsPattern' && last && !this.copiedBars([last, point]))
      return;
    this.pending = [...this.pending, point];
    const needed = neededPoints(kind);
    if (needed !== null && this.pending.length >= needed) {
      this.complete(kind);
      return;
    }
    this.options.tools.events().onPendingChange?.(this.pending.length);
    this.showPreview(this.pending);
  }

  /** Finishes a path that is still collecting points (Enter key). */
  finish(): void {
    if (
      this.options.tool() === 'path' &&
      this.pending.length >= PATH_MIN_POINTS
    )
      this.complete('path');
  }

  /** Drops the points, reporting `onPendingChange(0)` when there were any and `report` is set. */
  drop(report: boolean): void {
    this.options.preview.show(null);
    if (this.pending.length > 0) {
      this.pending = [];
      if (report) this.options.tools.events().onPendingChange?.(0);
    }
  }

  /** The preview with its next point at the crosshair. */
  follow(param: MouseEventParams): void {
    if (this.pending.length === 0) return;
    const { points } = this.options;
    const point = points.pointAt(param);
    this.showPreview(
      point
        ? [...this.pending, points.magnetized(point, param.sourceEvent)]
        : this.pending,
    );
  }

  /** A click on the last point of an open path, which ends it (a double-click). */
  private closesPath(kind: DrawingKind, point: DrawingPoint): boolean {
    const last = this.pending.at(-1);
    return (
      neededPoints(kind) === null &&
      last !== undefined &&
      this.isSamePoint(last, point)
    );
  }

  private isSamePoint(a: DrawingPoint, b: DrawingPoint): boolean {
    const ya = this.options.points.priceY(a.price);
    const yb = this.options.points.priceY(b.price);
    return (
      a.time === b.time &&
      ya !== null &&
      yb !== null &&
      Math.abs(ya - yb) < SAME_POINT_PX
    );
  }

  private copiedBars([a, b]: DrawingPoint[]) {
    return a && b
      ? copyBars(this.options.points.candles(), a.time, b.time)
      : null;
  }

  private complete(kind: DrawingKind): void {
    const events = this.options.tools.events();
    const pattern =
      kind === 'barsPattern' ? this.copiedBars(this.pending) : null;
    if (pattern) {
      this.drop(true);
      events.onDrawingAdd?.(kind, pattern.points, pattern.bars);
      return;
    }
    const points = this.finalPoints(kind);
    this.drop(true);
    events.onDrawingAdd?.(kind, points);
  }

  /** The pending points, or for a position the three it is drawn with. */
  private finalPoints(kind: DrawingKind): DrawingPoint[] {
    const [first] = this.pending;
    if (!first || !isPositionKind(kind)) return this.pending;
    const { barSeconds, skipWeekends } = this.options.tools.state();
    return positionPoints(
      kind,
      first,
      averageRange(this.options.points.candles(), first.price),
      barSeconds,
      skipWeekends,
    );
  }

  private showPreview(points: DrawingPoint[]): void {
    const tool = this.options.tool();
    if (tool === 'cursor' || tool === 'alert') return;
    this.options.preview.showKeyed(JSON.stringify(points), () => {
      const pattern = tool === 'barsPattern' ? this.copiedBars(points) : null;
      return {
        ...draft('preview', tool, pattern?.points ?? points, '…'),
        ...(pattern && { bars: pattern.bars }),
      };
    });
  }
}

/** How many clicks a kind takes, or null for a path that ends on a double-click or Enter. */
function neededPoints(kind: DrawingKind): number | null {
  const spec = KIND_SPECS[kind];
  return spec.clicks ?? spec.points;
}
