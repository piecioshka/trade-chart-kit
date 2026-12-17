import type { DragHandle, DrawingKind } from './model';
import { type Px } from './geometry';
/** An arrow on a point that moves freely, so it differs from the hand over the line. */
export type HandleCursor = 'default' | 'ew-resize' | 'ns-resize' | 'nwse-resize' | 'nesw-resize';
/** A spot on a drawing to grab, and what dragging it changes. */
export interface Handle extends Px {
    moves: DragHandle;
    /** Squares sit on the sides and move one side only. */
    shape: 'circle' | 'square';
    cursor: HandleCursor;
}
/**
 * The entry moves its price and the left edge, the target and the stop only
 * their own prices, and the handle on the right edge moves the target's time.
 */
export declare function positionHandles(points: readonly Px[]): Handle[];
/** Every spot a drawing can be reshaped by; `points` are its points in pixels. */
export declare function drawingHandles(kind: DrawingKind, points: readonly Px[]): Handle[];
/**
 * The middle of a trend line, marked while the line is selected or hovered. It is no handle:
 * dragging it moves the whole line. A short line has none, which would run into its ends.
 */
export declare function middleMark(kind: DrawingKind, points: readonly Px[]): Px | null;
