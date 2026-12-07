import type { MouseEventParams } from 'lightweight-charts';
import type {
  ChartExtensions,
  PointerHit,
  TradeChartEvents,
} from '../core/types';
import { xToLogical } from '../math/logicalPosition';
import { barEnd } from '../time/barTime';
import type { Candle } from '../types';
import { copyBars, moveByBars } from './barsPattern';
import { MEASURE_ID, type DrawingsPrimitive } from './DrawingsPrimitive';
import { distance, fractionalTime, simplifyPath, type Px } from './geometry';
import { snapPrice } from './magnet';
import {
  BRUSH_TOLERANCE,
  defaultStyle,
  dragPoints,
  KIND_SPECS,
  PATH_MIN_POINTS,
  type ChartDrawing,
  type DragHandle,
  type DrawingKind,
  type DrawingPoint,
} from './model';
import {
  averageRange,
  constrainPoints,
  isPositionKind,
  positionPoints,
} from './position';

/** What a click on the chart does: select, add an alert, or place a drawing of a kind. */
export type Tool = 'cursor' | 'alert' | DrawingKind;

/** A second click this close to the previous point finishes a path (a double-click). */
const SAME_POINT_PX = 6;
/** A press that moved further than this pans the chart instead of placing a point. */
const DRAG_PX = 4;
/** How far, in pixels, the drawing magnet reaches for a bar's open, high, low or close. */
const MAGNET_PX = 30;

/** What the tools read from the core at the moment they need it. */
export interface DrawingToolsContext {
  barSeconds: number;
  skipWeekends: boolean;
  /** The drawing magnet; Cmd or Ctrl held turns it the other way around. */
  magnet: boolean;
}

export interface DrawingToolsOptions {
  extensions: Pick<
    ChartExtensions,
    | 'chart'
    | 'container'
    | 'candles'
    | 'onPointer'
    | 'onCrosshairMove'
    | 'onKey'
    | 'priceAt'
    | 'timeAt'
    | 'priceSeries'
    | 'releaseInput'
  >;
  events(): TradeChartEvents;
  state(): DrawingToolsContext;
  /** The attached primitive, or null while the feature is off. */
  primitive(): DrawingsPrimitive | null;
  /** The host's drawings, as last passed. */
  drawings(): readonly ChartDrawing[];
  /** Shows a dragged drawing in its new place until the host passes its own list. */
  keepDrawings(drawings: readonly ChartDrawing[]): void;
  /** Whether alert lines take presses (`alertInput()`) has changed. */
  alertInputChanged(): void;
}

/** The Shift + click measurement; it follows the pointer until `fixed`. */
interface Measure {
  a: DrawingPoint;
  b: DrawingPoint;
  fixed: boolean;
}

interface Drag {
  id: string;
  /** What the grabbed handle changes, or null when the whole drawing moves. */
  handle: DragHandle | null;
  start: DrawingPoint;
  original: DrawingPoint[];
  points: DrawingPoint[];
}

/** A drawing that is not the host's: the one being placed, with the default look. */
function draft(
  id: string,
  kind: DrawingKind,
  points: DrawingPoint[],
  defaultText = '',
): ChartDrawing {
  return {
    id,
    kind,
    points,
    style: defaultStyle(kind),
    // A line can have a text, but starts without one.
    text: kind === 'text' ? defaultText : '',
    locked: false,
  };
}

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
  private pending: DrawingPoint[] = [];
  /** The brush stroke being drawn: its pixels and the bar times it maps onto. */
  private brush: { pixels: Px[]; times: number[] } | null = null;
  private previewKey = '';
  private pressedAt: { x: number; y: number } | null = null;
  /** Where the pointer was last seen on the chart. */
  private pointer: { x: number; y: number } | null = null;
  private drag: Drag | null = null;
  private measure: Measure | null = null;
  /** Whether alert lines take presses, as last reported. */
  private alertInputValue = true;

  constructor(private readonly options: DrawingToolsOptions) {
    const { onPointer, onCrosshairMove, onKey } = options.extensions;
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

  currentTool(): Tool {
    return this.tool;
  }

  setTool(tool: Tool): void {
    this.tool = tool;
    this.options.primitive()?.update({ interactive: tool === 'cursor' });
    this.clearMeasure();
    this.syncAlertInput();
    this.endBrush(false);
    this.cancelPending();
  }

  /**
   * Alert lines take presses only with the cursor and no measurement in progress: a drawing
   * tool places its points on them, and the click that ends a measurement may land on one.
   * While the feature is off nothing here takes a click, so the lines may.
   */
  alertInput(): boolean {
    if (!this.active()) return true;
    const following = this.measure !== null && !this.measure.fixed;
    return this.tool === 'cursor' && !following;
  }

  /** Reports a change of `alertInput()`, also after the feature went on or off. */
  syncAlertInput(): void {
    const enabled = this.alertInput();
    if (enabled === this.alertInputValue) return;
    this.alertInputValue = enabled;
    this.options.alertInputChanged();
  }

  isDragging(): boolean {
    return this.drag !== null;
  }

  /**
   * Ends whatever is in progress without a result, when the feature goes off or the chart goes
   * away; pending points go without `onPendingChange`.
   */
  reset(): void {
    this.stopDrag();
    this.endBrush(false);
    this.clearMeasure();
    this.dropPending(false);
  }

  /** Finishes a path that is still collecting points (Enter key). */
  finishPending(): void {
    if (this.tool === 'path' && this.pending.length >= PATH_MIN_POINTS)
      this.completePending('path');
  }

  cancelPending(): void {
    this.dropPending(true);
  }

  /** What Esc does: removes the measurement and drops the pending points. */
  cancelInteraction(): void {
    this.clearMeasure();
    this.cancelPending();
  }

  private dropPending(report: boolean): void {
    this.previewKey = '';
    this.options.primitive()?.update({ preview: null });
    if (this.pending.length > 0) {
      this.pending = [];
      if (report) this.options.events().onPendingChange?.(0);
    }
  }

  /** Removes the measurement, if there is one. */
  clearMeasure(): void {
    if (!this.measure) return;
    this.setMeasure(null);
    this.options.primitive()?.update({ preview: null });
  }

  /** Starts, fixes or removes the measurement; the chart element shows its state for tests. */
  private setMeasure(measure: Measure | null): void {
    this.measure = measure;
    const { dataset } = this.options.extensions.container;
    if (measure) dataset.measure = measure.fixed ? 'fixed' : 'following';
    else delete dataset.measure;
    this.syncAlertInput();
  }

  /**
   * Shift + click with the cursor starts a measurement, the next click fixes
   * its end and the one after it, or Esc, removes it. It is never saved, so it
   * is no drawing of the host. Returns whether the click was its own: the
   * starting and the fixing click are taken, so no host `onPointer('click')`
   * handler sees them.
   */
  private measureClick(event: MouseEvent, point: DrawingPoint): boolean {
    const measure = this.measure;
    if (event.shiftKey || (measure && !measure.fixed)) {
      const at = this.magnetized(point, event);
      if (!measure || measure.fixed)
        this.setMeasure({ a: at, b: at, fixed: false });
      else this.setMeasure({ a: measure.a, b: at, fixed: true });
      this.showMeasure();
      return true;
    }
    this.clearMeasure();
    return false;
  }

  private showMeasure(): void {
    if (!this.measure) return;
    this.previewKey = '';
    this.options.primitive()?.update({
      preview: draft(MEASURE_ID, 'measure', [this.measure.a, this.measure.b]),
    });
  }

  /** A line from the keyboard, where the pointer is; false when it is not over the chart. */
  drawAtPointer(kind: DrawingKind): boolean {
    // A chart hidden under the pointer gets no pointerleave.
    if (!this.active() || !this.pointer) return false;
    if (!this.options.extensions.container.matches(':hover')) return false;
    const point = this.pointAtCoordinate(this.pointer.x, this.pointer.y);
    if (!point) return false;
    this.cancelPending();
    // Only Alt is held, so the magnet applies as set.
    this.options.events().onDrawingAdd?.(kind, [this.magnetized(point)]);
    return true;
  }

  private active(): boolean {
    return this.options.primitive() !== null;
  }

  private pointAt(param: MouseEventParams): DrawingPoint | null {
    if (!param.point || (param.paneIndex ?? 0) !== 0) return null;
    return this.pointAtCoordinate(param.point.x, param.point.y);
  }

  /** Chart point under pane coordinates of the main pane, or null outside it. */
  private pointAtCoordinate(x: number, y: number): DrawingPoint | null {
    const { priceAt, timeAt } = this.options.extensions;
    const price = priceAt(x, y);
    if (price === null) return null;
    // Right of the newest bar the core counts bars on, past hidden weekends too.
    const time = timeAt(x);
    return time === null ? null : { time, price };
  }

  /** The drawing under a point of the main pane, or null. */
  private hitAt(x: number, y: number): string | null {
    if (this.options.extensions.priceAt(x, y) === null) return null;
    return this.options.primitive()?.hitTest(x, y)?.externalId ?? null;
  }

  private localPoint(event: MouseEvent): { x: number; y: number } {
    const bounds = this.options.extensions.chart
      .chartElement()
      .getBoundingClientRect();
    return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  }

  /** The y of a price on the main pane, or null. */
  private priceY(price: number): number | null {
    return this.options.extensions.priceSeries().priceToCoordinate(price);
  }

  private candles(): readonly Candle[] {
    return this.options.extensions.candles();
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

  /**
   * A point moved to the open, high, low or close of its bar when the drawing
   * magnet is on; Cmd or Ctrl held turns it the other way around.
   */
  private magnetized(
    point: DrawingPoint,
    keys?: { metaKey: boolean; ctrlKey: boolean },
  ): DrawingPoint {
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

  /**
   * A press that grabs a drawing or starts a brush stroke returns true: the core then keeps the
   * chart from panning and zooming until the press ends.
   */
  private onPointerDown({ x, y, event }: PointerHit): boolean {
    this.pressedAt = { x: event.clientX, y: event.clientY };
    if (this.tool === 'brush' && event.button === 0)
      return this.startBrush(x, y);
    if (this.tool !== 'cursor' || event.button !== 0) return false;
    const primitive = this.options.primitive();
    const hit = primitive?.hitTest(x, y);
    const grabbed = primitive?.handleAt(x, y);
    const id = grabbed?.id ?? hit?.externalId;
    const drawing = this.options.drawings().find((item) => item.id === id);
    const start = this.pointAtCoordinate(x, y);
    // A locked drawing selects (the click does) but never moves or reshapes.
    if (!drawing || drawing.locked || !start) return false;
    this.startDrag({
      id: drawing.id,
      handle: grabbed?.handle.moves ?? null,
      start,
      original: drawing.points,
      points: drawing.points,
    });
    // Held whole, the drawing shows a grabbing hand until the button is let go;
    // a handle keeps the cursor it had on hover (see styles.css).
    this.options.extensions.container.dataset.dragCursor =
      grabbed?.handle.cursor ?? 'grabbing';
    this.options.events().onDrawingSelect?.(drawing.id);
    return true;
  }

  private startDrag(drag: Drag): void {
    this.drag = drag;
    const win = this.window();
    win?.addEventListener('pointermove', this.onDragMove);
    win?.addEventListener('pointerup', this.onDragEnd);
    win?.addEventListener('pointercancel', this.onDragEnd);
    // A release outside the window may never reach the page: the drag ends where it started.
    win?.addEventListener('blur', this.onDragBlur);
  }

  private readonly onDragMove = (event: PointerEvent): void => {
    const drag = this.drag;
    if (!drag) return;
    const { x, y } = this.localPoint(event);
    const current = this.pointAtCoordinate(x, y);
    if (!current) return;
    // The magnet moves a dragged point, not a whole drawing.
    const target = drag.handle ? this.magnetized(current, event) : current;
    const drawings = this.options.drawings();
    const kind = drawings.find((item) => item.id === drag.id)?.kind;
    const { barSeconds, skipWeekends } = this.options.state();
    const moved =
      kind === 'barsPattern' && !drag.handle
        ? moveByBars(
            drag.original,
            drag.start,
            target,
            this.candles().map((candle) => candle.time),
            barSeconds,
            skipWeekends,
          )
        : dragPoints(drag.original, drag.handle, drag.start, target);
    drag.points = kind ? constrainPoints(kind, moved) : moved;
    this.options.primitive()?.update({
      drawings: withPoints(drawings, drag.id, drag.points),
    });
  };

  private readonly onDragEnd = (): void => {
    const drag = this.drag;
    this.stopDrag();
    if (!drag) return;
    const drawings = this.options.drawings();
    // The host may have removed the drawing mid-drag: there is nothing left to move.
    const exists = drawings.some((item) => item.id === drag.id);
    if (drag.points === drag.original || !exists) {
      // A list the host passed during the drag was held back until now.
      this.options.primitive()?.update({ drawings });
      return;
    }
    // Keep the new place on screen until the host sends the updated drawings back.
    this.options.keepDrawings(withPoints(drawings, drag.id, drag.points));
    this.options.events().onDrawingMove?.(drag.id, drag.points);
  };

  private readonly onDragBlur = (): void => {
    if (!this.drag) return;
    this.stopDrag();
    this.options.primitive()?.update({ drawings: this.options.drawings() });
  };

  private stopDrag(): void {
    if (!this.drag) return;
    this.drag = null;
    delete this.options.extensions.container.dataset.dragCursor;
    this.options.extensions.releaseInput();
    const win = this.window();
    win?.removeEventListener('pointermove', this.onDragMove);
    win?.removeEventListener('pointerup', this.onDragEnd);
    win?.removeEventListener('pointercancel', this.onDragEnd);
    win?.removeEventListener('blur', this.onDragBlur);
  }

  /** The brush draws while the button is held, so the chart must not pan under it. */
  private startBrush(x: number, y: number): boolean {
    if (!this.pointAtCoordinate(x, y)) return false;
    this.brush = {
      pixels: [{ x, y }],
      times: this.candles().map((candle) => candle.time),
    };
    const win = this.window();
    win?.addEventListener('pointermove', this.onBrushMove);
    win?.addEventListener('pointerup', this.onBrushEnd);
    win?.addEventListener('pointercancel', this.onBrushEnd);
    // A release outside the window may never reach the page.
    win?.addEventListener('blur', this.onBrushEnd);
    return true;
  }

  private readonly onBrushMove = (event: PointerEvent): void => {
    const brush = this.brush;
    if (!brush) return;
    // The button was let go somewhere the page did not see.
    if (event.buttons === 0) {
      this.endBrush(true);
      return;
    }
    const { x, y } = this.localPoint(event);
    if (!this.pointAtCoordinate(x, y)) return;
    brush.pixels.push({ x, y });
    this.previewKey = '';
    this.options.primitive()?.update({
      preview: draft(
        'preview',
        'brush',
        this.strokePoints(brush.pixels, brush.times),
      ),
    });
  };

  private readonly onBrushEnd = (): void => this.endBrush(true);

  /** Chart points of pixels; between two bars a point keeps its fractional bar. */
  private strokePoints(pixels: Px[], times: number[]): DrawingPoint[] {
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

  /** Ends the stroke; a stroke that never left its start leaves no drawing. */
  private endBrush(commit: boolean): void {
    const brush = this.brush;
    if (!brush) return;
    this.brush = null;
    const win = this.window();
    win?.removeEventListener('pointermove', this.onBrushMove);
    win?.removeEventListener('pointerup', this.onBrushEnd);
    win?.removeEventListener('pointercancel', this.onBrushEnd);
    win?.removeEventListener('blur', this.onBrushEnd);
    // The button may have been let go where the page did not see it.
    this.options.extensions.releaseInput();
    this.previewKey = '';
    this.options.primitive()?.update({ preview: null });
    const [start] = brush.pixels;
    const moved = brush.pixels.some(
      (pixel) => start && distance(start, pixel) > BRUSH_TOLERANCE,
    );
    if (!commit || !moved) return;
    const points = this.strokePoints(
      simplifyPath(brush.pixels, BRUSH_TOLERANCE),
      brush.times,
    );
    if (points.length >= PATH_MIN_POINTS)
      this.options.events().onDrawingAdd?.('brush', points);
  }

  /** A double-click on a drawing with the cursor edits it; no later handler sees it. */
  private onDoubleClick({ x, y }: PointerHit): boolean {
    if (this.tool !== 'cursor') return false;
    const id = this.hitAt(x, y);
    if (id === null) return false;
    this.options.events().onDrawingEdit?.(id);
    return true;
  }

  /** Returns true for a click that a drawing tool took. */
  private onClick({ x, y, event }: PointerHit): boolean {
    const pressed = this.pressedAt;
    this.pressedAt = null;
    // A brush stroke is not a click, however short it is.
    if (this.tool === 'brush') return this.pointAtCoordinate(x, y) !== null;
    if (
      pressed &&
      Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) > DRAG_PX
    )
      return false;
    const point = this.pointAtCoordinate(x, y);
    if (!point) return false;
    if (this.tool === 'cursor') {
      // The measurement's own clicks select nothing.
      if (this.measureClick(event, point)) return true;
      this.options.events().onDrawingSelect?.(this.hitAt(x, y));
      return false;
    }
    // The alert tool is not a drawing; the magnet does not move its price.
    if (this.tool === 'alert') {
      this.options.events().onAlertAdd?.(point.price);
      return true;
    }
    this.addPendingPoint(this.tool, this.magnetized(point, event));
    return true;
  }

  private addPendingPoint(kind: DrawingKind, point: DrawingPoint): void {
    const spec = KIND_SPECS[kind];
    const needed = spec.clicks ?? spec.points;
    const last = this.pending.at(-1);
    if (needed === null && last && this.isSamePoint(last, point)) {
      if (this.pending.length >= PATH_MIN_POINTS) this.completePending(kind);
      return;
    }
    // The second click waits until there are bars to copy.
    if (kind === 'barsPattern' && last && !this.copiedBars([last, point]))
      return;
    this.pending = [...this.pending, point];
    if (needed !== null && this.pending.length >= needed) {
      this.completePending(kind);
      return;
    }
    this.options.events().onPendingChange?.(this.pending.length);
    this.showPreview(this.pending);
  }

  private isSamePoint(a: DrawingPoint, b: DrawingPoint): boolean {
    const ya = this.priceY(a.price);
    const yb = this.priceY(b.price);
    return (
      a.time === b.time &&
      ya !== null &&
      yb !== null &&
      Math.abs(ya - yb) < SAME_POINT_PX
    );
  }

  private copiedBars([a, b]: DrawingPoint[]) {
    return a && b ? copyBars(this.candles(), a.time, b.time) : null;
  }

  private completePending(kind: DrawingKind): void {
    const events = this.options.events();
    const pattern =
      kind === 'barsPattern' ? this.copiedBars(this.pending) : null;
    if (pattern) {
      this.cancelPending();
      events.onDrawingAdd?.(kind, pattern.points, pattern.bars);
      return;
    }
    const [first] = this.pending;
    const { barSeconds, skipWeekends } = this.options.state();
    const points =
      first && isPositionKind(kind)
        ? positionPoints(
            kind,
            first,
            averageRange(this.candles(), first.price),
            barSeconds,
            skipWeekends,
          )
        : this.pending;
    this.cancelPending();
    events.onDrawingAdd?.(kind, points);
  }

  private showPreview(points: DrawingPoint[]): void {
    const tool = this.tool;
    if (tool === 'cursor' || tool === 'alert') return;
    const key = JSON.stringify(points);
    if (key === this.previewKey) return;
    this.previewKey = key;
    const pattern = tool === 'barsPattern' ? this.copiedBars(points) : null;
    this.options.primitive()?.update({
      preview: {
        ...draft('preview', tool, pattern?.points ?? points, '…'),
        ...(pattern && { bars: pattern.bars }),
      },
    });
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
    if (this.measure && !this.measure.fixed) {
      const point = this.pointAt(param);
      if (point) {
        this.measure = {
          ...this.measure,
          b: this.magnetized(point, param.sourceEvent),
        };
        this.showMeasure();
      }
    }
    if (this.pending.length === 0) return;
    const point = this.pointAt(param);
    this.showPreview(
      point
        ? [...this.pending, this.magnetized(point, param.sourceEvent)]
        : this.pending,
    );
  }

  private window(): Window | null {
    return this.options.extensions.container.ownerDocument.defaultView;
  }
}

/** The list with one drawing at new points. */
function withPoints(
  drawings: readonly ChartDrawing[],
  id: string,
  points: DrawingPoint[],
): ChartDrawing[] {
  return drawings.map((drawing) =>
    drawing.id === id ? { ...drawing, points } : drawing,
  );
}
