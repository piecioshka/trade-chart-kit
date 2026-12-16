/*
 * Adapted from the official Lightweight Charts plugin example
 * "user-price-alerts" (github.com/tradingview/lightweight-charts,
 * plugin-examples/src/plugins/user-price-alerts, commit f455d211).
 * Copyright TradingView, Inc. Licensed under the Apache License 2.0 (see
 * LICENSE in this directory). Changes are marked with "Changed:" comments.
 */

import type {
  ChartOptions,
  IChartApi,
  ISeriesApi,
  ISeriesPrimitive,
  IPrimitivePaneView,
  PrimitiveHoveredItem,
  SeriesAttachedParameter,
  SeriesType,
  Time,
} from 'lightweight-charts';
import {
  averageWidthPerCharacter,
  buttonWidth,
  centreLabelHeight,
  centreLabelInlinePadding,
  getAddIconPaths,
  removeButtonWidth,
  showCentreLabelDistance,
} from './constants';
import type {
  AlertColors,
  AlertRendererData,
  IRendererData,
} from './irenderer-data';
import {
  MouseHandlers,
  hasModifier,
  type MousePosition,
  type PointerPress,
} from './mouse';
import { UserAlertPricePaneView } from './pane-view';

// Changed: the alerts live in the page's own store, so the state class with
// its delegates is gone; the primitive shows what it is given and reports
// clicks through these callbacks.
export interface UserAlertInfo {
  id: string;
  price: number;
}

export interface UserPriceAlertsOptions {
  /**
   * The "+" next to the crosshair label was clicked at this price; Changed:
   * also where, in pane coordinates, so the page can offer what to add.
   */
  onAdd: (price: number, position: { x: number; y: number }) => void;
  /** The remove button of an alert's hover label was clicked. */
  onRemove: (id: string) => void;
  /** An alert line was dragged to this price. */
  onMove: (id: string, price: number) => void;
  /** Text of the hover label, e.g. "Brent crossing 72.50". */
  labelText: (alert: UserAlertInfo) => string;
  /** Changed: added; a click on an alert line selects it, anywhere else clears it. */
  onSelect: (id: string | null) => void;
}

/** Changed: colors of the original light look, overridable per theme. */
export interface UserPriceAlertsColors extends AlertColors {
  /** Lines, icons and the crosshair label (originally #131722). */
  main: string;
  /** The "+" button under the pointer (originally #50535E). */
  hover: string;
}

export const LIGHT_ALERT_COLORS: UserPriceAlertsColors = {
  main: '#131722',
  hover: '#50535E',
  onMain: '#FFFFFF',
  labelBackground: '#FFFFFF',
  labelText: '#131722',
  removeHover: '#F0F3FA',
  divider: '#F1F3FB',
  marker: '#131722',
  button: '#131722',
  buttonHover: '#50535E',
};

/** Changed: how close to an alert line a press grabs it, in pixels. */
const DRAG_TOLERANCE = 5;
/** Changed: a press that moves less than this is a click, not a drag. */
const DRAG_THRESHOLD = 2;
/**
 * Changed: how far the resize handle of the separator under the main pane reaches into it, in
 * pixels (lightweight-charts draws it 9 px tall, 4 px above the separator row and 4 px below).
 */
const SEPARATOR_HANDLE = 4;

interface AlertDrag {
  id: string;
  startY: number;
  moved: boolean;
  pointerId: number;
  /** The chart's own scrolling and scaling, put back after the drag. */
  restore: Pick<ChartOptions, 'handleScroll' | 'handleScale'>;
}

export class UserPriceAlerts implements ISeriesPrimitive<Time> {
  private _chart: IChartApi | undefined = undefined;
  private _series: ISeriesApi<SeriesType> | undefined = undefined;
  private _mouseHandlers: MouseHandlers;

  private _paneViews: UserAlertPricePaneView[] = [];
  private _pricePaneViews: UserAlertPricePaneView[] = [];

  private _lastMouseUpdate: MousePosition | null = null;
  private _currentCursor: string | null = null;

  // Changed: alerts, options, colors and the update request are kept here.
  private _alerts: UserAlertInfo[] = [];
  private readonly _options: UserPriceAlertsOptions;
  private _colors: UserPriceAlertsColors = LIGHT_ALERT_COLORS;
  private _requestUpdate: (() => void) | null = null;
  // Changed: the alert line being dragged, and the click that ends a press
  // on a line, which must not add an alert or remove one.
  private _drag: AlertDrag | null = null;
  private _suppressClick = false;
  // Changed: whether the lines take the pointer at all, and whether the
  // current press began while they did, without a modifier key: the click
  // of a press the page had is the page's, even if input came back since.
  private _inputEnabled = true;
  private _pressOwned = true;

  constructor(options: UserPriceAlertsOptions) {
    this._options = options;
    this._mouseHandlers = new MouseHandlers();
  }

  /** Changed: replaces addAlert/removeAlert of the original state class. */
  setAlerts(alerts: readonly UserAlertInfo[]): void {
    this._alerts = [...alerts].sort((a, b) => b.price - a.price);
    this._requestUpdate?.();
  }

  /** Changed: added, the original colors fit a light background only. */
  setColors(colors: UserPriceAlertsColors): void {
    this._colors = colors;
    this._requestUpdate?.();
  }

  private _lineWidth = 1;
  private _dash: number[] = [4, 4];

  /** Changed: added; thickness and dash pattern of the alert lines. */
  setLineStyle(lineWidth: number, dash: number[]): void {
    this._lineWidth = lineWidth;
    this._dash = dash;
    this._requestUpdate?.();
  }

  /**
   * Changed: added; with input off the lines are only drawn: no drag, no selection, no "+",
   * no remove button, and every press and click is left to the page. Turning it off ends a
   * drag in progress without moving the line.
   */
  setInputEnabled(enabled: boolean): void {
    if (enabled === this._inputEnabled) return;
    this._inputEnabled = enabled;
    this._suppressClick = false;
    const drag = this._drag;
    if (!enabled && drag) {
      this._drag = null;
      this._releaseDrag(drag);
    }
    this._requestUpdate?.();
  }

  private _linesVisible = true;

  /**
   * Changed: added; with the lines hidden only the markers on the price scale are drawn, and
   * there is no line to press or hover. The "+" stays.
   */
  setLinesVisible(visible: boolean): void {
    this._linesVisible = visible;
    this._requestUpdate?.();
  }

  alerts(): UserAlertInfo[] {
    return this._alerts;
  }

  attached({ chart, series, requestUpdate }: SeriesAttachedParameter<Time>) {
    this._chart = chart;
    this._series = series;
    this._requestUpdate = requestUpdate;
    this._paneViews = [new UserAlertPricePaneView(false)];
    this._pricePaneViews = [new UserAlertPricePaneView(true)];
    this._mouseHandlers.attached(chart, series);
    this._mouseHandlers.mouseMoved().subscribe((mouseUpdate) => {
      this._lastMouseUpdate = mouseUpdate;
      requestUpdate();
    }, this);
    // Delegates call back without `this`, so the methods are wrapped.
    this._mouseHandlers
      .pressed()
      .subscribe((press) => this._startDrag(press), this);
    this._mouseHandlers.pointerMoved().subscribe((position) => {
      if (!this._drag) return;
      if (Math.abs(position.y - this._drag.startY) > DRAG_THRESHOLD) {
        this._drag.moved = true;
      }
      // Changed: a dragged line stays inside the main pane.
      this._lastMouseUpdate = {
        ...position,
        y: this._clampToMainPane(position.y),
      };
      requestUpdate();
    }, this);
    this._mouseHandlers
      .released()
      .subscribe((press) => this._endDrag(press), this);
    this._mouseHandlers.clicked().subscribe((mousePosition) => {
      if (this._suppressClick) {
        this._suppressClick = false;
        return;
      }
      // Changed: with input off, or after a press the page had, a click is the page's.
      if (!this._inputEnabled || !this._pressOwned) return;
      if (mousePosition && this._series) {
        // Changed: the "+" counts only inside the main pane.
        if (
          this._isHovering(mousePosition) &&
          this._pointerInMainPane(mousePosition.y)
        ) {
          const price = this._series.coordinateToPrice(mousePosition.y);
          if (price) {
            this._options.onAdd(price, {
              x: mousePosition.x,
              y: mousePosition.y,
            });
          }
        }
        if (this._hoveringID) {
          this._options.onRemove(this._hoveringID);
        } else if (!this._isHovering(mousePosition)) {
          // Changed: a click away from the alert lines clears the selection.
          this._options.onSelect(null);
        }
      }
    }, this);
  }

  /**
   * Changed: a press on an alert line starts dragging it; not with input off or with a
   * modifier key.
   */
  private _startDrag({ position, event }: PointerPress): void {
    this._suppressClick = false;
    this._pressOwned = this._inputEnabled && !hasModifier(event);
    if (!this._pressOwned) return;
    if (event.button !== 0 || !this._chart || this._hoveringID) return;
    const id = this._alertIdAt(position.y);
    if (!id) return;

    // Keeps the chart from scrolling under the line.
    event.stopPropagation();
    event.preventDefault();
    const options = this._chart.options();
    this._drag = {
      id,
      startY: position.y,
      moved: false,
      pointerId: event.pointerId,
      restore: {
        handleScroll: options.handleScroll,
        handleScale: options.handleScale,
      },
    };
    this._chart.applyOptions({ handleScroll: false, handleScale: false });
    this._chart.chartElement().setPointerCapture(event.pointerId);
    this._suppressClick = true;
  }

  /** Changed: releasing a dragged line reports its new price. */
  private _endDrag({ position, event }: PointerPress): void {
    const drag = this._drag;
    if (!drag || event.pointerId !== drag.pointerId) return;
    this._drag = null;
    this._releaseDrag(drag);

    const price = drag.moved
      ? (this._series?.coordinateToPrice(this._clampToMainPane(position.y)) ??
        null)
      : null;
    // Changed: a press on a line that does not move it selects the alert.
    if (!drag.moved) this._options.onSelect(drag.id);
    if (event.type === 'pointerup' && price !== null) {
      this._options.onMove(drag.id, price);
    }
  }

  /** Changed: added; gives the pointer and the chart's scrolling back after a drag. */
  private _releaseDrag(drag: AlertDrag): void {
    const element = this._chart?.chartElement();
    if (element?.hasPointerCapture(drag.pointerId)) {
      element.releasePointerCapture(drag.pointerId);
    }
    // Changed: the saved options come back only while the drag's own lock is
    // still on. A host that locks the chart for the same press (and unlocks it
    // on a lost focus) has already put them right, and an old snapshot taken
    // under its lock would disable scrolling for good.
    const current = this._chart?.options();
    if (current?.handleScroll === false && current.handleScale === false) {
      this._chart?.applyOptions(drag.restore);
    }
    this._requestUpdate?.();
  }

  /** Changed: added; marks one alert line as selected. */
  setSelected(id: string | null): void {
    this._selectedId = id;
    this._requestUpdate?.();
  }

  private _selectedId: string | null = null;

  /**
   * Changed: added; the alert a press at y would grab, none while the pointer
   * is on the hover label's remove button.
   */
  grabbableAt(y: number): string | null {
    if (!this._inputEnabled) return null;
    return this._hoveringID ? null : this._alertIdAt(y);
  }

  /**
   * Changed: added; whether a press at this point (chart element pixels) lands on one of the
   * plugin's own controls: the "+" by the price scale or the remove button of the hover label.
   */
  hitsControl(x: number, y: number): boolean {
    const element = this._chart?.chartElement();
    const series = this._series;
    if (!this._inputEnabled || !element || !series || !this._chart)
      return false;
    const position: MousePosition = {
      x,
      y,
      xPositionRelativeToPriceScale:
        element.clientWidth - series.priceScale().width() - x,
      overPriceScale: false,
      overTimeScale:
        y > element.clientHeight - this._chart.timeScale().height(),
    };
    position.overPriceScale = position.xPositionRelativeToPriceScale < 0;
    // Changed: outside the main pane (an indicator pane, a separator, the time scale) no
    // control is hit.
    if (!this._pointerInMainPane(y)) return false;
    return this._isHovering(position) || this._onRemoveButton(position);
  }

  /** Changed: added; the remove button of the shown hover label, at the point itself. */
  private _onRemoveButton(position: MousePosition): boolean {
    const series = this._series;
    const alert = this._alerts.find(({ id }) => id === this._labelID);
    if (!series || !this._chart || !alert) return false;
    const alertY = series.priceToCoordinate(alert.price);
    if (alertY === null) return false;
    return this._isHoveringRemoveButton(
      position,
      this._chart.timeScale().width(),
      alertY,
      this._options.labelText(alert).length,
    );
  }

  /** Changed: the alert whose line is within reach of a y coordinate. */
  alertIdAt(y: number): string | null {
    return this._alertIdAt(y);
  }

  /**
   * Changed: added; whether y lies in the plot area of the main pane (pane 0): below its top,
   * above the separator to the next pane and above the time scale. The upstream example maps
   * any y to a price, so an alert off the main pane's range could be hit from another pane.
   */
  // Changed: the alert series lives in pane 0, as the core assumes (it attaches the price series
  // there and reads the main pane's height from `panes()[0]`), so pane 0 is where lines are.
  private _inMainPane(y: number): boolean {
    const chart = this._chart;
    if (!chart) return false;
    return y >= 0 && y < chart.paneSize(0).height;
  }

  /**
   * Changed: added; whether the pointer at y is in the main pane and, with a pane below it, not
   * on the resize handle of the separator, which reaches into the main pane: a press there is
   * the separator's.
   */
  private _pointerInMainPane(y: number): boolean {
    const chart = this._chart;
    if (!chart) return false;
    const handle = chart.panes().length > 1 ? SEPARATOR_HANDLE : 0;
    return y >= 0 && y < chart.paneSize(0).height - handle;
  }

  /** Changed: added; y moved into the main pane, for a dragged line. */
  private _clampToMainPane(y: number): number {
    const height = this._chart?.paneSize(0).height ?? 0;
    return Math.min(Math.max(y, 0), Math.max(height - 1, 0));
  }

  // Changed: only a pointer inside the main pane hits a line, and only a line drawn inside it.
  private _alertIdAt(y: number): string | null {
    const series = this._series;
    if (!this._linesVisible) return null;
    if (!series || !this._pointerInMainPane(y)) return null;
    let closest: { id: string; distance: number } | null = null;
    for (const alert of this._alerts) {
      const alertY = series.priceToCoordinate(alert.price);
      if (alertY === null || !this._inMainPane(alertY)) continue;
      const distance = Math.abs(alertY - y);
      if (distance > DRAG_TOLERANCE) continue;
      if (!closest || distance < closest.distance) {
        closest = { id: alert.id, distance };
      }
    }
    return closest?.id ?? null;
  }

  detached() {
    this._mouseHandlers.pressed().unsubscribeAll(this);
    this._mouseHandlers.pointerMoved().unsubscribeAll(this);
    this._mouseHandlers.released().unsubscribeAll(this);
    this._mouseHandlers.mouseMoved().unsubscribeAll(this);
    this._mouseHandlers.clicked().unsubscribeAll(this);
    this._mouseHandlers.detached();
    this._series = undefined;
    this._requestUpdate = null;
  }

  paneViews(): readonly IPrimitivePaneView[] {
    return this._paneViews;
  }

  priceAxisPaneViews(): readonly IPrimitivePaneView[] {
    return this._pricePaneViews;
  }

  updateAllViews(): void {
    const alerts = this.alerts();
    const rendererData = this._calculateRendererData(
      alerts,
      this._lastMouseUpdate,
    );
    this._currentCursor = null;
    const mouse = this._lastMouseUpdate;
    const hoverRemove = rendererData?.alerts.some(
      (alert) => alert.showHover && alert.hoverRemove,
    );
    // Changed: a grabbable alert line shows a vertical resize cursor; with
    // input off the lines show no cursor of their own.
    if (!this._inputEnabled) {
      this._currentCursor = null;
    } else if (
      this._drag ||
      (!hoverRemove &&
        mouse &&
        !mouse.overPriceScale &&
        this._alertIdAt(mouse.y) !== null)
    ) {
      this._currentCursor = 'ns-resize';
    } else if (rendererData?.button?.hovering || hoverRemove) {
      this._currentCursor = 'pointer';
    }
    this._paneViews.forEach((pv) => pv.update(rendererData));
    this._pricePaneViews.forEach((pv) => pv.update(rendererData));
  }

  hitTest(): PrimitiveHoveredItem | null {
    if (!this._currentCursor) return null;
    return {
      cursorStyle: this._currentCursor,
      externalId: 'user-alerts-primitive',
      zOrder: 'top',
    };
  }

  _isHovering(mousePosition: MousePosition | null): boolean {
    return Boolean(
      mousePosition &&
      mousePosition.xPositionRelativeToPriceScale >= 1 &&
      mousePosition.xPositionRelativeToPriceScale < buttonWidth,
    );
  }

  _isHoveringRemoveButton(
    mousePosition: MousePosition | null,
    timescaleWidth: number,
    alertY: number,
    textLength: number,
  ): boolean {
    if (!mousePosition || !timescaleWidth) return false;
    const distanceY = Math.abs(mousePosition.y - alertY);
    if (distanceY > centreLabelHeight / 2) return false;
    const labelWidth =
      centreLabelInlinePadding * 2 +
      removeButtonWidth +
      textLength * averageWidthPerCharacter;
    const buttonCentreX =
      (timescaleWidth + labelWidth - removeButtonWidth) * 0.5;
    const distanceX = Math.abs(mousePosition.x - buttonCentreX);
    return distanceX <= removeButtonWidth / 2;
  }

  private _hoveringID: string = '';
  // Changed: the alert whose hover label is shown, kept while the pointer is on it.
  private _labelID: string = '';

  /**
   * We are calculating this here instead of within a view
   * because the data is identical for both Renderers so lets
   * rather calculate it once here.
   */
  _calculateRendererData(
    alertsInfo: UserAlertInfo[],
    mousePosition: MousePosition | null,
  ): IRendererData | null {
    const series = this._series;
    if (!series) return null;
    const priceFormatter = series.priceFormatter();

    // Changed: neither the price label nor the "+" while the pointer is on
    // the price scale itself.
    // Changed: nor outside the main pane.
    const showCrosshair =
      mousePosition &&
      !mousePosition.overTimeScale &&
      !mousePosition.overPriceScale &&
      this._pointerInMainPane(mousePosition.y);
    // Changed: no "+" with input off.
    const showButton = showCrosshair && this._inputEnabled;
    const crosshairPrice =
      mousePosition && series.coordinateToPrice(mousePosition.y);
    const crosshairPriceText = priceFormatter.format(crosshairPrice ?? -100);

    let closestDistance = Infinity;
    let closestIndex: number = -1;

    const alerts: (AlertRendererData & { price: number; id: string })[] =
      alertsInfo.map((alertInfo, index) => {
        // Changed: a dragged line follows the pointer.
        const dragged =
          this._drag?.id === alertInfo.id && this._drag.moved && mousePosition;
        // Changed: clamped, as `mousemove` sets the position as well as `pointermove`.
        const y = dragged
          ? this._clampToMainPane(mousePosition.y)
          : (series.priceToCoordinate(alertInfo.price) ?? -100);
        // Changed: a hover label (with its remove button) only for a line inside the main
        // pane, under a pointer inside it.
        if (
          mousePosition?.y &&
          this._inMainPane(y) &&
          this._pointerInMainPane(mousePosition.y)
        ) {
          const distance = Math.abs(mousePosition.y - y);
          if (distance < closestDistance) {
            closestIndex = index;
            closestDistance = distance;
          }
        }
        return {
          y,
          showHover: false,
          selected: alertInfo.id === this._selectedId,
          price: alertInfo.price,
          id: alertInfo.id,
        };
      });
    this._hoveringID = '';
    // Changed: no hover label while dragging, its price would be stale.
    // Changed: the closest alert is read once and checked, as required by
    // `noUncheckedIndexedAccess`.
    const a = closestIndex >= 0 ? alerts[closestIndex] : undefined;
    const onLabel =
      a !== undefined &&
      a.id === this._labelID &&
      closestDistance <= centreLabelHeight / 2;
    // Changed: no hover label with its remove button with input off or the lines hidden.
    const showLabel =
      this._linesVisible &&
      this._inputEnabled &&
      !this._drag &&
      a !== undefined &&
      (closestDistance < showCentreLabelDistance || onLabel);
    this._labelID = showLabel && a ? a.id : '';
    if (showLabel && a !== undefined) {
      const timescaleWidth = this._chart?.timeScale().width() ?? 0;
      // Changed: the text comes from the page, in its language.
      const text = this._options.labelText(a);
      const hoverRemove = this._isHoveringRemoveButton(
        mousePosition,
        timescaleWidth,
        a.y,
        text.length,
      );
      alerts[closestIndex] = {
        ...a,
        showHover: true,
        text,
        hoverRemove,
      };
      if (hoverRemove) this._hoveringID = a.id;
    }
    return {
      alerts,
      button: showButton
        ? {
            hovering: this._isHovering(mousePosition),
            hoverColor: this._colors.hover,
            crosshairLabelIcon: getAddIconPaths(),
          }
        : null,
      color: this._colors.main,
      linesVisible: this._linesVisible,
      lineWidth: this._lineWidth,
      dash: this._dash,
      colors: this._colors,
      crosshair: showCrosshair
        ? {
            y: mousePosition.y,
            text: crosshairPriceText,
          }
        : null,
    };
  }
}
