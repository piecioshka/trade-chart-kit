import type { CanvasRenderingTarget2D } from 'fancy-canvas';
import type { IPrimitivePaneRenderer } from 'lightweight-charts';
import type { IRendererData } from './irenderer-data';
export declare abstract class PaneRendererBase implements IPrimitivePaneRenderer {
    _data: IRendererData | null;
    abstract draw(target: CanvasRenderingTarget2D): void;
    update(data: IRendererData | null): void;
}
