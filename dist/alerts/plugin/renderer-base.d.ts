import type { IPrimitivePaneRenderer } from 'lightweight-charts';
import type { IRendererData } from './irenderer-data';
export type CanvasRenderingTarget2D = Parameters<IPrimitivePaneRenderer['draw']>[0];
export type BitmapCoordinatesRenderingScope = Parameters<Parameters<CanvasRenderingTarget2D['useBitmapCoordinateSpace']>[0]>[0];
export declare abstract class PaneRendererBase implements IPrimitivePaneRenderer {
    _data: IRendererData | null;
    abstract draw(target: CanvasRenderingTarget2D): void;
    update(data: IRendererData | null): void;
}
