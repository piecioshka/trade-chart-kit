import type { MouseEventParams } from 'lightweight-charts';
import type { ChartPoints } from './drawingToolsPoints';
import { draft, type PreviewView } from './drawingToolsPreview';
import { MEASURE_ID } from './DrawingsPrimitive';
import type { DrawingPoint } from './model';

/** The Shift + click measurement; it follows the pointer until `fixed`. */
interface Measure {
  a: DrawingPoint;
  b: DrawingPoint;
  fixed: boolean;
}

export interface MeasureToolOptions {
  /** The chart element, whose dataset shows the state for tests. */
  container: HTMLElement;
  points: ChartPoints;
  preview: PreviewView;
  /** The measurement started, got fixed or went away. */
  changed(): void;
}

/**
 * Shift + click with the cursor starts a measurement, the next click fixes its end and the one
 * after it, or Esc, removes it. It is never saved, so it is no drawing of the host.
 */
export class MeasureTool {
  private measure: Measure | null = null;

  constructor(private readonly options: MeasureToolOptions) {}

  /** Whether a measurement's end still follows the pointer. */
  following(): boolean {
    return this.measure !== null && !this.measure.fixed;
  }

  /** Removes the measurement, if there is one. */
  clear(): void {
    if (!this.measure) return;
    this.set(null);
    this.options.preview.show(null);
  }

  /**
   * A cursor click. Returns whether the click was the measurement's own: the starting and the
   * fixing click are taken, so no host `onPointer('click')` handler sees them.
   */
  click(event: MouseEvent, point: DrawingPoint): boolean {
    const measure = this.measure;
    if (event.shiftKey || (measure && !measure.fixed)) {
      const at = this.options.points.magnetized(point, event);
      if (!measure || measure.fixed) this.set({ a: at, b: at, fixed: false });
      else this.set({ a: measure.a, b: at, fixed: true });
      this.show();
      return true;
    }
    this.clear();
    return false;
  }

  /** Moves the end of a following measurement to the crosshair. */
  follow(param: MouseEventParams): void {
    if (!this.measure || this.measure.fixed) return;
    const { points } = this.options;
    const point = points.pointAt(param);
    if (!point) return;
    this.measure = {
      ...this.measure,
      b: points.magnetized(point, param.sourceEvent),
    };
    this.show();
  }

  /** Starts, fixes or removes the measurement; the chart element shows its state for tests. */
  private set(measure: Measure | null): void {
    this.measure = measure;
    const { dataset } = this.options.container;
    if (measure) dataset.measure = measure.fixed ? 'fixed' : 'following';
    else delete dataset.measure;
    this.options.changed();
  }

  private show(): void {
    if (!this.measure) return;
    this.options.preview.show(
      draft(MEASURE_ID, 'measure', [this.measure.a, this.measure.b]),
    );
  }
}
