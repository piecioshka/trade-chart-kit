import type { ChartExtensions, TradeChartEvents } from '../core/types';
import { type DrawingsPrimitive } from './DrawingsPrimitive';
import { type ChartDrawing, type DrawingKind } from './model';
/** What a click on the chart does: select, add an alert, or place a drawing of a kind. */
export type Tool = 'cursor' | 'alert' | DrawingKind;
/** What the tools read from the core at the moment they need it. */
export interface DrawingToolsContext {
    barSeconds: number;
    skipWeekends: boolean;
    /** The drawing magnet; Cmd or Ctrl held turns it the other way around. */
    magnet: boolean;
}
export interface DrawingToolsOptions {
    extensions: Pick<ChartExtensions, 'chart' | 'container' | 'candles' | 'onPointer' | 'onCrosshairMove' | 'onKey' | 'priceAt' | 'timeAt' | 'priceSeries' | 'releaseInput'>;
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
    private pending;
    /** The brush stroke being drawn: its pixels and the bar times it maps onto. */
    private brush;
    private previewKey;
    private pressedAt;
    /** Where the pointer was last seen on the chart. */
    private pointer;
    private drag;
    private measure;
    /** Whether alert lines take presses, as last reported. */
    private alertInputValue;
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
    private dropPending;
    /** Removes the measurement, if there is one. */
    clearMeasure(): void;
    /** Starts, fixes or removes the measurement; the chart element shows its state for tests. */
    private setMeasure;
    /**
     * Shift + click with the cursor starts a measurement, the next click fixes
     * its end and the one after it, or Esc, removes it. It is never saved, so it
     * is no drawing of the host. Returns whether the click was its own: the
     * starting and the fixing click are taken, so no host `onPointer('click')`
     * handler sees them.
     */
    private measureClick;
    private showMeasure;
    /** A line from the keyboard, where the pointer is; false when it is not over the chart. */
    drawAtPointer(kind: DrawingKind): boolean;
    private active;
    private pointAt;
    /** Chart point under pane coordinates of the main pane, or null outside it. */
    private pointAtCoordinate;
    /** The drawing under a point of the main pane, or null. */
    private hitAt;
    private localPoint;
    /** The y of a price on the main pane, or null. */
    private priceY;
    private candles;
    /** The bar a time falls in or opens at, or null before the first one. */
    private candleAt;
    /**
     * A point moved to the open, high, low or close of its bar when the drawing
     * magnet is on; Cmd or Ctrl held turns it the other way around.
     */
    private magnetized;
    /**
     * A press that grabs a drawing or starts a brush stroke returns true: the core then keeps the
     * chart from panning and zooming until the press ends.
     */
    private onPointerDown;
    private startDrag;
    private readonly onDragMove;
    private readonly onDragEnd;
    private readonly onDragBlur;
    private stopDrag;
    /** The brush draws while the button is held, so the chart must not pan under it. */
    private startBrush;
    private readonly onBrushMove;
    private readonly onBrushEnd;
    /** Chart points of pixels; between two bars a point keeps its fractional bar. */
    private strokePoints;
    /** Ends the stroke; a stroke that never left its start leaves no drawing. */
    private endBrush;
    /** A double-click on a drawing with the cursor edits it; no later handler sees it. */
    private onDoubleClick;
    /** Returns true for a click that a drawing tool took. */
    private onClick;
    private addPendingPoint;
    private isSamePoint;
    private copiedBars;
    private completePending;
    private showPreview;
    /** Follows the user's own pointer, not a crosshair set from another chart. */
    private hoverDrawing;
    private handleCrosshair;
    private window;
}
