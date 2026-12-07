import type { ChartPoints } from './drawingToolsPoints';
import type { DrawingToolsOptions } from './drawingToolsTypes';
import { type ChartDrawing, type DrawingPoint } from './model';
/** The list with one drawing at new points. */
export declare function withPoints(drawings: readonly ChartDrawing[], id: string, points: DrawingPoint[]): ChartDrawing[];
/**
 * A drawing, or one of its handles, dragged with the cursor: it follows the pointer on the
 * window until the button is let go, and the host hears of the move once, at the end.
 */
export declare class DrawingDrag {
    private readonly options;
    private readonly points;
    private drag;
    constructor(options: DrawingToolsOptions, points: ChartPoints);
    isDragging(): boolean;
    /**
     * A left press with the cursor; true when it grabbed a drawing, so the core keeps the chart
     * from panning and zooming until the press ends.
     */
    press(x: number, y: number): boolean;
    /** Ends a drag without a result. */
    stop(): void;
    /** The host's drawing under a point, by one of its handles or its body. */
    private grabAt;
    private start;
    private readonly onMove;
    /** The dragged points with the pointer at `target`; a bars pattern moves by whole bars. */
    private moved;
    private readonly onEnd;
    private readonly onBlur;
}
