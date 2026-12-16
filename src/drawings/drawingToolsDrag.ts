import { moveByBars } from './barsPattern';
import type { ChartPoints } from './drawingToolsPoints';
import type { DrawingToolsOptions } from './drawingToolsTypes';
import {
  dragPoints,
  type ChartDrawing,
  type DragHandle,
  type DrawingKind,
  type DrawingPoint,
} from './model';
import { constrainPoints } from './position';

interface Drag {
  id: string;
  /** What the grabbed handle changes, or null when the whole drawing moves. */
  handle: DragHandle | null;
  start: DrawingPoint;
  original: DrawingPoint[];
  points: DrawingPoint[];
  /** The cursor while the drawing follows the pointer. */
  cursor: string;
}

/** A drawing under a press, with what the press holds of it. */
interface Grab {
  drawing: ChartDrawing;
  handle: DragHandle | null;
  /** The cursor once the pointer moves with the button held. */
  cursor: string;
}

/** The list with one drawing at new points. */
export function withPoints(
  drawings: readonly ChartDrawing[],
  id: string,
  points: DrawingPoint[],
): ChartDrawing[] {
  return drawings.map((drawing) =>
    drawing.id === id ? { ...drawing, points } : drawing,
  );
}

/**
 * A drawing, or one of its handles, dragged with the cursor: it follows the pointer on the
 * window until the button is let go, and the host hears of the move once, at the end.
 */
export class DrawingDrag {
  private drag: Drag | null = null;

  constructor(
    private readonly options: DrawingToolsOptions,
    private readonly points: ChartPoints,
  ) {}

  isDragging(): boolean {
    return this.drag !== null;
  }

  /**
   * A left press with the cursor; true when it grabbed a drawing, so the core keeps the chart
   * from panning and zooming until the press ends.
   */
  press(x: number, y: number): boolean {
    const grab = this.grabAt(x, y);
    const start = this.points.pointAtCoordinate(x, y);
    // A locked drawing selects (the click does) but never moves or reshapes.
    if (!grab || grab.drawing.locked || !start) return false;
    const { drawing } = grab;
    this.start({
      id: drawing.id,
      handle: grab.handle,
      start,
      original: drawing.points,
      points: drawing.points,
      cursor: grab.cursor,
    });
    this.options.events().onDrawingSelect?.(drawing.id);
    return true;
  }

  /** Ends a drag without a result. */
  stop(): void {
    if (!this.drag) return;
    this.drag = null;
    delete this.options.extensions.container.dataset.dragCursor;
    this.options.extensions.releaseInput();
    const win = this.points.window();
    win?.removeEventListener('pointermove', this.onMove);
    win?.removeEventListener('pointerup', this.onEnd);
    win?.removeEventListener('pointercancel', this.onEnd);
    win?.removeEventListener('blur', this.onBlur);
  }

  /** The host's drawing under a point, by one of its handles or its body. */
  private grabAt(x: number, y: number): Grab | null {
    const primitive = this.options.primitive();
    const grabbed = primitive?.handleAt(x, y);
    const id = grabbed ? grabbed.id : primitive?.hitTest(x, y)?.externalId;
    const drawing = this.options.drawings().find((item) => item.id === id);
    if (!drawing) return null;
    if (!grabbed) return { drawing, handle: null, cursor: 'grabbing' };
    return {
      drawing,
      handle: grabbed.handle.moves,
      cursor: grabbed.handle.cursor,
    };
  }

  private start(drag: Drag): void {
    this.drag = drag;
    const win = this.points.window();
    win?.addEventListener('pointermove', this.onMove);
    win?.addEventListener('pointerup', this.onEnd);
    win?.addEventListener('pointercancel', this.onEnd);
    // A release outside the window may never reach the page: the drag ends where it started.
    win?.addEventListener('blur', this.onBlur);
  }

  private readonly onMove = (event: PointerEvent): void => {
    const drag = this.drag;
    if (!drag) return;
    const { x, y } = this.points.localPoint(event);
    const current = this.points.pointAtCoordinate(x, y);
    if (!current) return;
    // Only a real move changes the cursor, never the press itself: a click just selects. A
    // drawing held whole shows a grabbing hand, a handle its hover cursor (see styles.css).
    this.options.extensions.container.dataset.dragCursor = drag.cursor;
    // The magnet moves a dragged point, not a whole drawing.
    const target = drag.handle
      ? this.points.magnetized(current, event)
      : current;
    const drawings = this.options.drawings();
    const kind = drawings.find((item) => item.id === drag.id)?.kind;
    const moved = this.moved(drag, kind, target);
    drag.points = kind ? constrainPoints(kind, moved) : moved;
    this.options.primitive()?.update({
      drawings: withPoints(drawings, drag.id, drag.points),
    });
  };

  /** The dragged points with the pointer at `target`; a bars pattern moves by whole bars. */
  private moved(
    drag: Drag,
    kind: DrawingKind | undefined,
    target: DrawingPoint,
  ): DrawingPoint[] {
    if (kind !== 'barsPattern' || drag.handle)
      return dragPoints(drag.original, drag.handle, drag.start, target);
    const { barSeconds, skipWeekends } = this.options.state();
    const times = this.points.candles().map((candle) => candle.time);
    return moveByBars(
      drag.original,
      drag.start,
      target,
      times,
      barSeconds,
      skipWeekends,
    );
  }

  private readonly onEnd = (): void => {
    const drag = this.drag;
    this.stop();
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

  private readonly onBlur = (): void => {
    if (!this.drag) return;
    this.stop();
    this.options.primitive()?.update({ drawings: this.options.drawings() });
  };
}
