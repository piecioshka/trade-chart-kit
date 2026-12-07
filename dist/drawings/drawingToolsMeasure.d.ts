import type { MouseEventParams } from 'lightweight-charts';
import type { ChartPoints } from './drawingToolsPoints';
import { type PreviewView } from './drawingToolsPreview';
import type { DrawingPoint } from './model';
export interface MeasureToolOptions {
    /** The chart element, whose dataset shows the state for tests. */
    container: HTMLElement;
    points: ChartPoints;
    preview: PreviewView;
    /** The measurement started, got fixed or went away. */
    changed(): void;
}
/**
 * Shift + click with the cursor starts a measurement, the next click fixes its end and the one
 * after it, or Esc, removes it. It is never saved, so it is no drawing of the host.
 */
export declare class MeasureTool {
    private readonly options;
    private measure;
    constructor(options: MeasureToolOptions);
    /** Whether a measurement's end still follows the pointer. */
    following(): boolean;
    /** Removes the measurement, if there is one. */
    clear(): void;
    /**
     * A cursor click. Returns whether the click was the measurement's own: the starting and the
     * fixing click are taken, so no host `onPointer('click')` handler sees them.
     */
    click(event: MouseEvent, point: DrawingPoint): boolean;
    /** Moves the end of a following measurement to the crosshair. */
    follow(param: MouseEventParams): void;
    /** Starts, fixes or removes the measurement; the chart element shows its state for tests. */
    private set;
    private show;
}
