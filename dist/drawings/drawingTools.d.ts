import type { DrawingToolsOptions, Tool } from './drawingToolsTypes';
import type { DrawingKind } from './model';
export type { DrawingToolsContext, DrawingToolsOptions, Tool, } from './drawingToolsTypes';
/**
 * The tool state machine on the main pane: placing points with a drawing tool and the preview
 * that follows the pointer, the brush, the `alert` tool, and with the cursor selecting, editing
 * (double-click), dragging a drawing or one of its handles and the Shift + click measurement.
 * It also decides whether alert lines take presses (`alertInput()`). The pointer and key
 * handlers are registered when it is created, before any handler of the host; they do nothing
 * while the primitive is off.
 */
export declare class DrawingTools {
    private readonly options;
    private tool;
    private pressedAt;
    /** Where the pointer was last seen on the chart. */
    private pointer;
    /** Whether alert lines take presses, as last reported. */
    private alertInputValue;
    private readonly points;
    private readonly pending;
    private readonly brush;
    private readonly drag;
    private readonly measure;
    constructor(options: DrawingToolsOptions);
    currentTool(): Tool;
    setTool(tool: Tool): void;
    /**
     * Alert lines take presses only with the cursor and no measurement in progress: a drawing
     * tool places its points on them, and the click that ends a measurement may land on one.
     * While the feature is off nothing here takes a click, so the lines may.
     */
    alertInput(): boolean;
    /** Reports a change of `alertInput()`, also after the feature went on or off. */
    syncAlertInput(): void;
    isDragging(): boolean;
    /**
     * Ends whatever is in progress without a result, when the feature goes off or the chart goes
     * away; pending points go without `onPendingChange`.
     */
    reset(): void;
    /** Finishes a path that is still collecting points (Enter key). */
    finishPending(): void;
    cancelPending(): void;
    /** What Esc does: removes the measurement and drops the pending points. */
    cancelInteraction(): void;
    /** Removes the measurement, if there is one. */
    clearMeasure(): void;
    /** A line from the keyboard, where the pointer is; false when it is not over the chart. */
    drawAtPointer(kind: DrawingKind): boolean;
    private listen;
    private active;
    /**
     * A press that grabs a drawing or starts a brush stroke returns true: the core then keeps the
     * chart from panning and zooming until the press ends.
     */
    private onPointerDown;
    /** A double-click on a drawing with the cursor edits it; no later handler sees it. */
    private onDoubleClick;
    /** Returns true for a click that a drawing tool took. */
    private onClick;
    /** Follows the user's own pointer, not a crosshair set from another chart. */
    private hoverDrawing;
    private handleCrosshair;
}
