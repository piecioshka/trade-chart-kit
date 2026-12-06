/*
 * Adapted from the official Lightweight Charts plugin example
 * "user-price-alerts" (github.com/tradingview/lightweight-charts,
 * plugin-examples/src/plugins/user-price-alerts, commit f455d211).
 * Copyright TradingView, Inc. Licensed under the Apache License 2.0 (see
 * LICENSE in this directory). Changes are marked with "Changed:" comments.
 */

import type {
  BitmapCoordinatesRenderingScope,
  CanvasRenderingTarget2D,
} from 'fancy-canvas';
import { PaneRendererBase } from './renderer-base';

export class PriceScalePaneRenderer extends PaneRendererBase {
  draw(target: CanvasRenderingTarget2D): void {
    target.useBitmapCoordinateSpace((scope) => {
      if (!this._data) return;
      // Changed: every alert has a marker on the price scale, under the
      // crosshair label.
      this._drawAlertMarkers(scope);
    });
  }

  /**
   * Changed: added; an isosceles triangle at the left edge of the price
   * scale, pointing at the price label of the alert.
   */
  _drawAlertMarkers(scope: BitmapCoordinatesRenderingScope) {
    if (!this._data?.alerts) return;
    const ctx = scope.context;
    const ratioX = scope.horizontalPixelRatio;
    const ratioY = scope.verticalPixelRatio;
    const left = 1;
    ctx.save();
    try {
      ctx.fillStyle = this._data.colors.marker;
      this._data.alerts.forEach((alert) => {
        ctx.beginPath();
        ctx.moveTo(left * ratioX, (alert.y - 5) * ratioY);
        ctx.lineTo((left + 8) * ratioX, alert.y * ratioY);
        ctx.lineTo(left * ratioX, (alert.y + 5) * ratioY);
        ctx.closePath();
        ctx.fill();
      });
    } finally {
      ctx.restore();
    }
  }
}
