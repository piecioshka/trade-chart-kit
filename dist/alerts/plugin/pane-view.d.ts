import type { IPrimitivePaneRenderer, IPrimitivePaneView, PrimitivePaneViewZOrder } from 'lightweight-charts';
import type { IRendererData } from './irenderer-data';
import { PaneRenderer } from './pane-renderer';
import { PriceScalePaneRenderer } from './price-scale-pane-renderer';
export declare class UserAlertPricePaneView implements IPrimitivePaneView {
    _renderer: PaneRenderer | PriceScalePaneRenderer;
    constructor(isPriceScale: boolean);
    private readonly _isPriceScale;
    zOrder(): PrimitivePaneViewZOrder;
    renderer(): IPrimitivePaneRenderer;
    update(data: IRendererData | null): void;
}
