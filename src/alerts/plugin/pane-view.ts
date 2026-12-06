/*
 * Adapted from the official Lightweight Charts plugin example
 * "user-price-alerts" (github.com/tradingview/lightweight-charts,
 * plugin-examples/src/plugins/user-price-alerts, commit f455d211).
 * Copyright TradingView, Inc. Licensed under the Apache License 2.0 (see
 * LICENSE in this directory). Changes are marked with "Changed:" comments.
 */

import type {
  IPrimitivePaneRenderer,
  IPrimitivePaneView,
  PrimitivePaneViewZOrder,
} from 'lightweight-charts';
import type { IRendererData } from './irenderer-data';
import { PaneRenderer } from './pane-renderer';
import { PriceScalePaneRenderer } from './price-scale-pane-renderer';

export class UserAlertPricePaneView implements IPrimitivePaneView {
  _renderer: PaneRenderer | PriceScalePaneRenderer;
  constructor(isPriceScale: boolean) {
    this._isPriceScale = isPriceScale;
    this._renderer = isPriceScale
      ? new PriceScalePaneRenderer()
      : new PaneRenderer();
  }

  private readonly _isPriceScale: boolean;

  zOrder(): PrimitivePaneViewZOrder {
    // Changed: the alert markers on the price scale go under the price label
    // at the pointer, which the chart draws on its top layer.
    return this._isPriceScale ? 'normal' : 'top';
  }

  renderer(): IPrimitivePaneRenderer {
    return this._renderer;
  }

  update(data: IRendererData | null) {
    this._renderer.update(data);
  }
}
