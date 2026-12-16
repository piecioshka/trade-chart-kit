/*
 * Adapted from the official Lightweight Charts plugin example
 * "user-price-alerts" (github.com/tradingview/lightweight-charts,
 * plugin-examples/src/plugins/user-price-alerts, commit f455d211).
 * Copyright TradingView, Inc. Licensed under the Apache License 2.0 (see
 * LICENSE in this directory). Changes are marked with "Changed:" comments.
 */

import {
  PaneRendererBase,
  type BitmapCoordinatesRenderingScope,
  type CanvasRenderingTarget2D,
} from './renderer-base';
import {
  averageWidthPerCharacter,
  buttonHeight,
  buttonWidth,
  centreLabelHeight,
  centreLabelInlinePadding,
  clockIconViewBoxSize,
  getCrossPath,
  crossViewBoxSize,
  iconPadding,
  iconSize,
  removeButtonWidth,
} from './constants';
import { positionsLine } from '@tradingview/lwc-toolkit/dimensions/positions';

export class PaneRenderer extends PaneRendererBase {
  draw(target: CanvasRenderingTarget2D): void {
    target.useBitmapCoordinateSpace((scope) => {
      if (!this._data) return;
      // Changed: the marker of each alert sits on the price scale
      // (PriceScalePaneRenderer), next to the line drawn here; no clock icon.
      this._drawAlertLines(scope);

      const hasRemoveHover = this._data.alerts.some(
        (alert) => alert.showHover && alert.hoverRemove,
      );

      // Changed: no line at the pointer height; the chart's own crosshair
      // already draws one, and an alert line appears once the alert exists.
      if (!hasRemoveHover) {
        this._drawCrosshairLabelButton(scope);
      }
      this._drawAlertLabel(scope);
    });
  }

  _drawHorizontalLine(
    scope: BitmapCoordinatesRenderingScope,
    data: {
      width: number;
      lineWidth: number;
      color: string;
      y: number;
      /** Changed: added; dash pattern in media pixels, empty for a solid line. */
      dash?: number[];
    },
  ) {
    const ctx = scope.context;
    try {
      const yPos = positionsLine(
        data.y,
        scope.verticalPixelRatio,
        data.lineWidth,
      );
      const yCentre = yPos.position + yPos.length / 2;

      ctx.save();
      ctx.beginPath();
      ctx.lineWidth = Math.max(
        1,
        Math.round(data.lineWidth * scope.verticalPixelRatio),
      );
      ctx.strokeStyle = data.color;
      // Changed: butt ends, round ones would fill the gaps of the dash pattern.
      ctx.lineCap = 'butt';
      ctx.setLineDash(
        (data.dash ?? [4, 4]).map(
          (length) => length * scope.horizontalPixelRatio,
        ),
      );
      ctx.moveTo(0, yCentre);
      // Changed: up to the price scale; the clock icon that took the end is gone.
      ctx.lineTo(data.width * scope.horizontalPixelRatio, yCentre);
      ctx.stroke();
    } finally {
      ctx.restore();
    }
  }

  _drawAlertLines(scope: BitmapCoordinatesRenderingScope) {
    if (!this._data?.alerts || !this._data.linesVisible) return;
    const color = this._data.color;
    this._data.alerts.forEach((alertData) => {
      this._drawHorizontalLine(scope, {
        width: scope.mediaSize.width,
        lineWidth: (this._data?.lineWidth ?? 1) + (alertData.selected ? 1 : 0),
        color,
        y: alertData.y,
        dash: this._data?.dash,
      });
    });
  }

  _calculateLabelWidth(textLength: number) {
    return (
      centreLabelInlinePadding * 2 +
      removeButtonWidth +
      textLength * averageWidthPerCharacter
    );
  }

  _drawAlertLabel(scope: BitmapCoordinatesRenderingScope) {
    if (!this._data?.alerts) return;
    const ctx = scope.context;
    const activeLabel = this._data.alerts.find((alert) => alert.showHover);
    if (!activeLabel || !activeLabel.showHover) return;
    const labelWidth = this._calculateLabelWidth(activeLabel.text.length);
    const labelXDimensions = positionsLine(
      scope.mediaSize.width / 2,
      scope.horizontalPixelRatio,
      labelWidth,
    );
    const yDimensions = positionsLine(
      activeLabel.y,
      scope.verticalPixelRatio,
      centreLabelHeight,
    );

    ctx.save();
    try {
      const radius = 4 * scope.horizontalPixelRatio;
      // draw main body background of label
      ctx.beginPath();
      ctx.roundRect(
        labelXDimensions.position,
        yDimensions.position,
        labelXDimensions.length,
        yDimensions.length,
        radius,
      );
      ctx.fillStyle =
        this._data.colors.labelBackground; /* Changed: was '#FFFFFF' */
      ctx.fill();

      const removeButtonStartX =
        labelXDimensions.position +
        labelXDimensions.length -
        removeButtonWidth * scope.horizontalPixelRatio;

      if (activeLabel.hoverRemove) {
        // draw hover background for remove button
        ctx.beginPath();
        ctx.roundRect(
          removeButtonStartX,
          yDimensions.position,
          removeButtonWidth * scope.horizontalPixelRatio,
          yDimensions.length,
          [0, radius, radius, 0],
        );
        ctx.fillStyle =
          this._data.colors.removeHover; /* Changed: was '#F0F3FA' */
        ctx.fill();
      }

      // draw button divider
      ctx.beginPath();
      const dividerDimensions = positionsLine(
        removeButtonStartX / scope.horizontalPixelRatio,
        scope.horizontalPixelRatio,
        1,
      );
      ctx.fillStyle = this._data.colors.divider; /* Changed: was '#F1F3FB' */
      ctx.fillRect(
        dividerDimensions.position,
        yDimensions.position,
        dividerDimensions.length,
        yDimensions.length,
      );

      // draw stroke for main body
      ctx.beginPath();
      ctx.roundRect(
        labelXDimensions.position,
        yDimensions.position,
        labelXDimensions.length,
        yDimensions.length,
        radius,
      );
      ctx.strokeStyle =
        this._data.colors.labelText; /* Changed: was '#131722' */
      ctx.lineWidth = 1 * scope.horizontalPixelRatio;
      ctx.stroke();

      // write text
      ctx.beginPath();
      ctx.fillStyle = this._data.colors.labelText; /* Changed: was '#131722' */
      ctx.textBaseline = 'middle';
      ctx.font = `${Math.round(12 * scope.verticalPixelRatio)}px sans-serif`;
      ctx.fillText(
        activeLabel.text,
        labelXDimensions.position +
          centreLabelInlinePadding * scope.horizontalPixelRatio,
        activeLabel.y * scope.verticalPixelRatio,
      );

      // draw button icon
      ctx.beginPath();
      const iconSize = 9;
      ctx.translate(
        removeButtonStartX +
          (scope.horizontalPixelRatio * (removeButtonWidth - iconSize)) / 2,
        (activeLabel.y - 5) * scope.verticalPixelRatio,
      );
      const scaling =
        (iconSize / crossViewBoxSize) * scope.horizontalPixelRatio;
      ctx.scale(scaling, scaling);
      ctx.fillStyle = this._data.colors.labelText; /* Changed: was '#131722' */
      ctx.fill(getCrossPath(), 'evenodd');
    } finally {
      ctx.restore();
    }
  }

  _drawCrosshairLabelButton(scope: BitmapCoordinatesRenderingScope) {
    if (!this._data?.button || !this._data?.crosshair) return;
    this._drawLabel(scope, {
      width: scope.mediaSize.width,
      labelHeight: buttonHeight,
      y: this._data.crosshair.y,
      roundedCorners: [2, 0, 0, 2],
      icon: this._data.button.crosshairLabelIcon,
      iconScaling: iconSize / clockIconViewBoxSize,
      padding: {
        left: iconPadding,
        top: iconPadding,
      },
      // Changed: the "+" matches the price label under the pointer.
      color: this._data.button.hovering
        ? this._data.colors.buttonHover
        : this._data.colors.button,
    });
  }

  _drawLabel(
    scope: BitmapCoordinatesRenderingScope,
    data: {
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
    },
  ) {
    const ctx = scope.context;
    try {
      ctx.save();
      ctx.beginPath();
      const yDimension = positionsLine(
        data.y,
        scope.verticalPixelRatio,
        data.labelHeight,
      );
      const x = (data.width - (buttonWidth + 1)) * scope.horizontalPixelRatio;
      ctx.roundRect(
        x,
        yDimension.position,
        buttonWidth * scope.horizontalPixelRatio,
        yDimension.length,
        adjustRadius(data.roundedCorners, scope.horizontalPixelRatio),
      );
      ctx.fillStyle = data.color;
      ctx.fill();
      ctx.beginPath();
      ctx.translate(
        x + data.padding.left * scope.horizontalPixelRatio,
        yDimension.position + data.padding.top * scope.verticalPixelRatio,
      );
      ctx.scale(
        data.iconScaling * scope.horizontalPixelRatio,
        data.iconScaling * scope.verticalPixelRatio,
      );
      ctx.fillStyle =
        this._data?.colors.onMain ?? '#FFFFFF'; /* Changed: was '#FFFFFF' */
      data.icon.forEach((path) => {
        ctx.beginPath();
        ctx.fill(path, 'evenodd');
      });
    } finally {
      ctx.restore();
    }
  }
}

// Changed: no type assertions; roundRect takes either shape.
function adjustRadius(
  radius: number | number[],
  pixelRatio: number,
): number | number[] {
  if (typeof radius === 'number') {
    return radius * pixelRatio;
  }
  return radius.map((i) => i * pixelRatio);
}
