import type { MouseEventParams } from 'lightweight-charts';
import type { PointerHit } from '../core/types';
import { BrushStroke } from './drawingToolsBrush';
import { DrawingDrag } from './drawingToolsDrag';
import { MeasureTool } from './drawingToolsMeasure';
import { PendingPoints } from './drawingToolsPending';
import { ChartPoints } from './drawingToolsPoints';
import { PreviewView } from './drawingToolsPreview';
import type { DrawingToolsOptions, Tool } from './drawingToolsTypes';
import type { DrawingKind } from './model';

export type {
  DrawingToolsContext,
  DrawingToolsOptions,
  Tool,
} from './drawingToolsTypes';

/** A press that moved further than this pans the chart instead of placing a point. */
const DRAG_PX = 4;

/**
 * The tool state machine on the main pane: placing points with a drawing tool and the preview
 * that follows the pointer, the brush, the `alert` tool, and with the cursor selecting, editing
 * (double-click), dragging a drawing or one of its handles and the Shift + click measurement.
 * It also decides whether alert lines take presses (`alertInput()`). The pointer and key
 * handlers are registered when it is created, before any handler of the host; they do nothing
 * while the primitive is off.
 */
export class DrawingTools {
  private tool: Tool = 'cursor';
  private pressedAt: { x: number; y: number } | null = null;
  /** Where the pointer was last seen on the chart. */
  private pointer: { x: number; y: number } | null = null;
  /** Whether alert lines take presses, as last reported. */
  private alertInputValue = true;
  private readonly points: ChartPoints;
  private readonly pending: PendingPoints;
  private readonly brush: BrushStroke;
  private readonly drag: DrawingDrag;
  private readonly measure: MeasureTool;

  constructor(private readonly options: DrawingToolsOptions) {
    const points = new ChartPoints(options);
    this.points = points;
    const preview = new PreviewView(() => options.primitive());
    this.pending = new PendingPoints({
      tools: options,
      points,
      preview,
      tool: () => this.tool,
    });
    this.brush = new BrushStroke(options, points, preview);
    this.drag = new DrawingDrag(options, points);
    this.measure = new MeasureTool({
      container: options.extensions.container,
      points,
      preview,
      changed: () => this.syncAlertInput(),
    });
    this.listen();
  }

  currentTool(): Tool {
    return this.tool;
  }

  setTool(tool: Tool): void {
    this.tool = tool;
    this.options.primitive()?.update({ interactive: tool === 'cursor' });
    this.clearMeasure();
    this.syncAlertInput();
    this.brush.end(false);
    this.cancelPending();
  }

  /**
   * Alert lines take presses only with the cursor and no measurement in progress: a drawing
   * tool places its points on them, and the click that ends a measurement may land on one.
   * While the feature is off nothing here takes a click, so the lines may.
   */
  alertInput(): boolean {
    if (!this.active()) return true;
    return this.tool === 'cursor' && !this.measure.following();
  }

  /** Reports a change of `alertInput()`, also after the feature went on or off. */
  syncAlertInput(): void {
    const enabled = this.alertInput();
    if (enabled === this.alertInputValue) return;
    this.alertInputValue = enabled;
    this.options.alertInputChanged();
  }

  isDragging(): boolean {
    return this.drag.isDragging();
  }

  /**
   * Ends whatever is in progress without a result, when the feature goes off or the chart goes
   * away; pending points go without `onPendingChange`.
   */
  reset(): void {
    this.drag.stop();
    this.brush.end(false);
    this.clearMeasure();
    this.pending.drop(false);
  }

  /** Finishes a path that is still collecting points (Enter key). */
  finishPending(): void {
    this.pending.finish();
  }

  cancelPending(): void {
    this.pending.drop(true);
  }

  /** What Esc does: removes the measurement and drops the pending points. */
  cancelInteraction(): void {
    this.clearMeasure();
    this.cancelPending();
  }

  /** Removes the measurement, if there is one. */
  clearMeasure(): void {
    this.measure.clear();
  }

  /** A line from the keyboard, where the pointer is; false when it is not over the chart. */
  drawAtPointer(kind: DrawingKind): boolean {
    // A chart hidden under the pointer gets no pointerleave.
    if (!this.active() || !this.pointer) return false;
    if (!this.options.extensions.container.matches(':hover')) return false;
    const point = this.points.pointAtCoordinate(this.pointer.x, this.pointer.y);
    if (!point) return false;
    this.cancelPending();
    // Only Alt is held, so the magnet applies as set.
    this.options.events().onDrawingAdd?.(kind, [this.points.magnetized(point)]);
    return true;
  }

  private listen(): void {
    const { onPointer, onCrosshairMove, onKey } = this.options.extensions;
    // The chart drops a quick second click elsewhere as a failed double-click,
    // so drawing and selecting work on the DOM clicks instead of subscribeClick.
    onPointer('down', (hit) => this.active() && this.onPointerDown(hit));
    onPointer('click', (hit) => this.active() && this.onClick(hit));
    onPointer('dblclick', (hit) => this.active() && this.onDoubleClick(hit));
    onPointer('move', ({ x, y }) => {
      if (this.active()) this.pointer = { x, y };
      return false;
    });
    onCrosshairMove((param) => {
      if (this.active()) this.handleCrosshair(param);
    });
    // Esc is left to the host as well (back to the cursor, say).
    onKey((event) => {
      if (this.active() && event.key === 'Escape') this.cancelInteraction();
      return false;
    });
  }

  private active(): boolean {
    return this.options.primitive() !== null;
  }

  /**
   * A press that grabs a drawing or starts a brush stroke returns true: the core then keeps the
   * chart from panning and zooming until the press ends.
   */
  private onPointerDown({ x, y, event }: PointerHit): boolean {
    this.pressedAt = { x: event.clientX, y: event.clientY };
    if (event.button !== 0) return false;
    if (this.tool === 'brush') return this.brush.start(x, y);
    return this.tool === 'cursor' && this.drag.press(x, y);
  }

  /** A double-click on a drawing with the cursor edits it; no later handler sees it. */
  private onDoubleClick({ x, y }: PointerHit): boolean {
    if (this.tool !== 'cursor') return false;
    const id = this.points.hitAt(x, y);
    if (id === null) return false;
    this.options.events().onDrawingEdit?.(id);
    return true;
  }

  /** Returns true for a click that a drawing tool took. */
  private onClick({ x, y, event }: PointerHit): boolean {
    const pressed = this.pressedAt;
    this.pressedAt = null;
    // A brush stroke is not a click, however short it is.
    if (this.tool === 'brush')
      return this.points.pointAtCoordinate(x, y) !== null;
    if (pressed && movedFrom(pressed, event)) return false;
    const point = this.points.pointAtCoordinate(x, y);
    if (!point) return false;
    if (this.tool === 'cursor') {
      // The measurement's own clicks select nothing.
      if (this.measure.click(event, point)) return true;
      this.options.events().onDrawingSelect?.(this.points.hitAt(x, y));
      return false;
    }
    // The alert tool is not a drawing; the magnet does not move its price.
    if (this.tool === 'alert') {
      this.options.events().onAlertAdd?.(point.price);
      return true;
    }
    this.pending.add(this.tool, this.points.magnetized(point, event));
    return true;
  }

  /** Follows the user's own pointer, not a crosshair set from another chart. */
  private hoverDrawing({ point, paneIndex, sourceEvent }: MouseEventParams) {
    if (point && !sourceEvent) return;
    const primitive = this.options.primitive();
    const hit =
      point && (paneIndex ?? 0) === 0
        ? primitive?.hitTest(point.x, point.y)
        : null;
    primitive?.setHovered(hit?.externalId ?? null);
  }

  private handleCrosshair(param: MouseEventParams): void {
    this.hoverDrawing(param);
    this.measure.follow(param);
    this.pending.follow(param);
  }
}

/** Whether the pointer went further than a click from where it was pressed. */
function movedFrom(pressed: { x: number; y: number }, event: MouseEvent) {
  return (
    Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) > DRAG_PX
  );
}
