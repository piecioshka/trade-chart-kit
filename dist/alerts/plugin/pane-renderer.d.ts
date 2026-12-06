import type { BitmapCoordinatesRenderingScope, CanvasRenderingTarget2D } from 'fancy-canvas';
import { PaneRendererBase } from './renderer-base';
export declare class PaneRenderer extends PaneRendererBase {
    draw(target: CanvasRenderingTarget2D): void;
    _drawHorizontalLine(scope: BitmapCoordinatesRenderingScope, data: {
        width: number;
        lineWidth: number;
        color: string;
        y: number;
        /** Changed: added; dash pattern in media pixels, empty for a solid line. */
        dash?: number[];
    }): void;
    _drawAlertLines(scope: BitmapCoordinatesRenderingScope): void;
    _calculateLabelWidth(textLength: number): number;
    _drawAlertLabel(scope: BitmapCoordinatesRenderingScope): void;
    _drawCrosshairLabelButton(scope: BitmapCoordinatesRenderingScope): void;
    _drawLabel(scope: BitmapCoordinatesRenderingScope, data: {
        width: number;
        labelHeight: number;
        y: number;
        roundedCorners: number | number[];
        icon: Path2D[];
        color: string;
        padding: {
            top: number;
            left: number;
        };
        iconScaling: number;
    }): void;
}
