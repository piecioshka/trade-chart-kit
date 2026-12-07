import type { ChartPoints } from './drawingToolsPoints';
import { draft, type PreviewView } from './drawingToolsPreview';
import type { DrawingToolsOptions } from './drawingToolsTypes';
import { distance, simplifyPath, type Px } from './geometry';
import { BRUSH_TOLERANCE, PATH_MIN_POINTS } from './model';

/** The stroke being drawn: its pixels and the bar times it maps onto. */
interface Stroke {
  pixels: Px[];
  times: number[];
}

/**
 * The brush: it draws while the button is held, following the pointer on the window, and adds
 * one drawing per stroke when the button is let go.
 */
export class BrushStroke {
  private stroke: Stroke | null = null;

  constructor(
    private readonly options: DrawingToolsOptions,
    private readonly points: ChartPoints,
    private readonly preview: PreviewView,
  ) {}

  /** The brush draws while the button is held, so the chart must not pan under it. */
  start(x: number, y: number): boolean {
    if (!this.points.pointAtCoordinate(x, y)) return false;
    this.stroke = {
      pixels: [{ x, y }],
      times: this.points.candles().map((candle) => candle.time),
    };
    const win = this.points.window();
    win?.addEventListener('pointermove', this.onMove);
    win?.addEventListener('pointerup', this.onEnd);
    win?.addEventListener('pointercancel', this.onEnd);
    // A release outside the window may never reach the page.
    win?.addEventListener('blur', this.onEnd);
    return true;
  }

  /** Ends the stroke; a stroke that never left its start leaves no drawing. */
  end(commit: boolean): void {
    const stroke = this.stroke;
    if (!stroke) return;
    this.stroke = null;
    this.unlisten();
    // The button may have been let go where the page did not see it.
    this.options.extensions.releaseInput();
    this.preview.show(null);
    if (commit && moved(stroke)) this.add(stroke);
  }

  private add(stroke: Stroke): void {
    const points = this.points.strokePoints(
      simplifyPath(stroke.pixels, BRUSH_TOLERANCE),
      stroke.times,
    );
    if (points.length >= PATH_MIN_POINTS)
      this.options.events().onDrawingAdd?.('brush', points);
  }

  private unlisten(): void {
    const win = this.points.window();
    win?.removeEventListener('pointermove', this.onMove);
    win?.removeEventListener('pointerup', this.onEnd);
    win?.removeEventListener('pointercancel', this.onEnd);
    win?.removeEventListener('blur', this.onEnd);
  }

  private readonly onMove = (event: PointerEvent): void => {
    const stroke = this.stroke;
    if (!stroke) return;
    // The button was let go somewhere the page did not see.
    if (event.buttons === 0) {
      this.end(true);
      return;
    }
    const { x, y } = this.points.localPoint(event);
    if (!this.points.pointAtCoordinate(x, y)) return;
    stroke.pixels.push({ x, y });
    this.preview.show(
      draft(
        'preview',
        'brush',
        this.points.strokePoints(stroke.pixels, stroke.times),
      ),
    );
  };

  private readonly onEnd = (): void => this.end(true);
}

/** Whether a stroke left the tolerance around its start. */
function moved({ pixels }: Stroke): boolean {
  const [start] = pixels;
  return pixels.some(
    (pixel) => start !== undefined && distance(start, pixel) > BRUSH_TOLERANCE,
  );
}
