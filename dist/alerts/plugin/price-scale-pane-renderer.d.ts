import type { BitmapCoordinatesRenderingScope, CanvasRenderingTarget2D } from 'fancy-canvas';
import { PaneRendererBase } from './renderer-base';
export declare class PriceScalePaneRenderer extends PaneRendererBase {
    draw(target: CanvasRenderingTarget2D): void;
    /**
     * Changed: added; an isosceles triangle at the left edge of the price
     * scale, pointing at the price label of the alert.
     */
    _drawAlertMarkers(scope: BitmapCoordinatesRenderingScope): void;
}
