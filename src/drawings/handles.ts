import type { DragHandle, DrawingKind } from './model';
import { distance, type Px } from './geometry';

/** An arrow on a point that moves freely, so it differs from the hand over the line. */
export type HandleCursor =
  'default' | 'ew-resize' | 'ns-resize' | 'nwse-resize' | 'nesw-resize';

/** A spot on a drawing to grab, and what dragging it changes. */
export interface Handle extends Px {
  moves: DragHandle;
  /** Squares sit on the sides and move one side only. */
  shape: 'circle' | 'square';
  cursor: HandleCursor;
}

/** Shorter sides have no square, which would run into the corners. */
const MIN_SIDE = 32;

/** The four corners and the middles of the four sides. */
function rectangleHandles(a: Px, b: Px): Handle[] {
  const xs = [a.x, b.x];
  const ys = [a.y, b.y];
  const falling = a.x <= b.x === a.y <= b.y;
  const corners = xs.flatMap((x, time) =>
    ys.map((y, price): Handle => {
      // The corners placed by hand lie on one diagonal, the other two on the other.
      const onDiagonal = time === price;
      return {
        x,
        y,
        moves: { time, price },
        shape: 'circle',
        cursor: onDiagonal === falling ? 'nwse-resize' : 'nesw-resize',
      };
    }),
  );
  const upright =
    Math.abs(a.y - b.y) < MIN_SIDE
      ? []
      : xs.map((x, time): Handle => ({
          x,
          y: (a.y + b.y) / 2,
          moves: { time, price: null },
          shape: 'square',
          cursor: 'ew-resize',
        }));
  const level =
    Math.abs(a.x - b.x) < MIN_SIDE
      ? []
      : ys.map((y, price): Handle => ({
          x: (a.x + b.x) / 2,
          y,
          moves: { time: null, price },
          shape: 'square',
          cursor: 'ns-resize',
        }));
  return [...corners, ...upright, ...level];
}

/**
 * The entry moves its price and the left edge, the target and the stop only
 * their own prices, and the handle on the right edge moves the target's time.
 */
export function positionHandles(points: readonly Px[]): Handle[] {
  const [entry, target, stop] = points;
  if (!entry || !target || !stop) return [];
  const middle = (entry.x + target.x) / 2;
  return [
    {
      ...entry,
      moves: { time: 0, price: 0 },
      shape: 'circle',
      cursor: 'default',
    },
    {
      x: target.x,
      y: entry.y,
      moves: { time: 1, price: null },
      shape: 'square',
      cursor: 'ew-resize',
    },
    {
      x: middle,
      y: target.y,
      moves: { time: null, price: 1 },
      shape: 'square',
      cursor: 'ns-resize',
    },
    {
      x: middle,
      y: stop.y,
      moves: { time: null, price: 2 },
      shape: 'square',
      cursor: 'ns-resize',
    },
  ];
}

/** Every spot a drawing can be reshaped by; `points` are its points in pixels. */
export function drawingHandles(
  kind: DrawingKind,
  points: readonly Px[],
): Handle[] {
  // A brush stroke has too many points to reshape: it only moves as a whole.
  if (kind === 'brush') return [];
  const [a, b] = points;
  if ((kind === 'rectangle' || kind === 'barsPattern') && a && b)
    return rectangleHandles(a, b);
  if (kind === 'long' || kind === 'short') return positionHandles(points);
  return points.map(({ x, y }, index) => ({
    x,
    y,
    moves: { time: index, price: index },
    shape: 'circle',
    cursor: 'default',
  }));
}

/**
 * The middle of a trend line, marked while the line is selected or hovered. It is no handle:
 * dragging it moves the whole line. A short line has none, which would run into its ends.
 */
export function middleMark(
  kind: DrawingKind,
  points: readonly Px[],
): Px | null {
  const [a, b] = points;
  if (kind !== 'trend' || !a || !b || distance(a, b) < MIN_SIDE) return null;
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}
