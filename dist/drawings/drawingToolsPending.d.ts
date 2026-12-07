import type { MouseEventParams } from 'lightweight-charts';
import type { ChartPoints } from './drawingToolsPoints';
import { type PreviewView } from './drawingToolsPreview';
import type { DrawingToolsOptions, Tool } from './drawingToolsTypes';
import { type DrawingKind, type DrawingPoint } from './model';
export interface PendingPointsOptions {
    tools: DrawingToolsOptions;
    points: ChartPoints;
    preview: PreviewView;
    tool(): Tool;
}
/**
 * The points placed so far with a drawing tool, the preview that follows the pointer, and the
 * drawing reported once the kind has all its points.
 */
export declare class PendingPoints {
    private readonly options;
    private pending;
    constructor(options: PendingPointsOptions);
    /** Adds a clicked point; the last one the kind needs reports the drawing. */
    add(kind: DrawingKind, point: DrawingPoint): void;
    /** Finishes a path that is still collecting points (Enter key). */
    finish(): void;
    /** Drops the points, reporting `onPendingChange(0)` when there were any and `report` is set. */
    drop(report: boolean): void;
    /** The preview with its next point at the crosshair. */
    follow(param: MouseEventParams): void;
    /** A click on the last point of an open path, which ends it (a double-click). */
    private closesPath;
    private isSamePoint;
    private copiedBars;
    private complete;
    /** The pending points, or for a position the three it is drawn with. */
    private finalPoints;
    private showPreview;
}
