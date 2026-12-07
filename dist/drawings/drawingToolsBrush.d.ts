import type { ChartPoints } from './drawingToolsPoints';
import { type PreviewView } from './drawingToolsPreview';
import type { DrawingToolsOptions } from './drawingToolsTypes';
/**
 * The brush: it draws while the button is held, following the pointer on the window, and adds
 * one drawing per stroke when the button is let go.
 */
export declare class BrushStroke {
    private readonly options;
    private readonly points;
    private readonly preview;
    private stroke;
    constructor(options: DrawingToolsOptions, points: ChartPoints, preview: PreviewView);
    /** The brush draws while the button is held, so the chart must not pan under it. */
    start(x: number, y: number): boolean;
    /** Ends the stroke; a stroke that never left its start leaves no drawing. */
    end(commit: boolean): void;
    private add;
    private unlisten;
    private readonly onMove;
    private readonly onEnd;
}
