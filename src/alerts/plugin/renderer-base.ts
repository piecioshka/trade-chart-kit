/*
 * Adapted from the official Lightweight Charts plugin example
 * "user-price-alerts" (github.com/tradingview/lightweight-charts,
 * plugin-examples/src/plugins/user-price-alerts, commit f455d211).
 * Copyright TradingView, Inc. Licensed under the Apache License 2.0 (see
 * LICENSE in this directory). Changes are marked with "Changed:" comments.
 */

import type { CanvasRenderingTarget2D } from 'fancy-canvas';
import type { IPrimitivePaneRenderer } from 'lightweight-charts';
import type { IRendererData } from './irenderer-data';

export abstract class PaneRendererBase implements IPrimitivePaneRenderer {
  _data: IRendererData | null = null;
  abstract draw(target: CanvasRenderingTarget2D): void;
  update(data: IRendererData | null) {
    this._data = data;
  }
}
