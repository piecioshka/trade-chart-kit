/*
 * Adapted from the official Lightweight Charts plugin example
 * "user-price-alerts" (github.com/tradingview/lightweight-charts,
 * plugin-examples/src/plugins/user-price-alerts, commit f455d211).
 * Copyright TradingView, Inc. Licensed under the Apache License 2.0 (see
 * LICENSE in this directory). Changes are marked with "Changed:" comments.
 */

import type { IChartApi, ISeriesApi, SeriesType } from 'lightweight-charts';
import { Delegate } from '@tradingview/lwc-toolkit/delegate';

// Changed: declared here instead of imported, so the shipped declarations
// do not reference the toolkit, which is bundled and not a dependency.
type Callback<T> = (param1: T) => void;

interface ISubscription<T = void> {
  subscribe(
    callback: Callback<T>,
    linkedObject?: unknown,
    singleshot?: boolean,
  ): void;
  unsubscribe(callback: Callback<T>): void;
  unsubscribeAll(linkedObject: unknown): void;
}

export interface MousePosition {
  x: number;
  y: number;
  xPositionRelativeToPriceScale: number;
  overPriceScale: boolean;
  overTimeScale: boolean;
}

/** Changed: added for dragging an alert line. */
export interface PointerPress {
  position: MousePosition;
  event: PointerEvent;
}

/**
 * Changed: added; a press or click with Shift, Alt, Ctrl or Meta belongs to the host's own
 * gestures (a measurement, a drawing point), never to the alerts.
 */
export function hasModifier(event: MouseEvent): boolean {
  return event.shiftKey || event.altKey || event.ctrlKey || event.metaKey;
}

type UnSubscriber = () => void;

/**
 * We are using our own mouse listeners on the container because
 * we need to know the mouse position when over the price scale
 * (in addition to the chart pane)
 */

export class MouseHandlers {
  _chart: IChartApi | undefined = undefined;
  _series: ISeriesApi<SeriesType> | undefined = undefined;
  _unSubscribers: UnSubscriber[] = [];

  private _clicked: Delegate<MousePosition | null> = new Delegate();
  private _mouseMoved: Delegate<MousePosition | null> = new Delegate();
  // Changed: pointer events, so a drag works with a finger as well.
  private _pressed: Delegate<PointerPress> = new Delegate();
  private _pointerMoved: Delegate<MousePosition> = new Delegate();
  private _released: Delegate<PointerPress> = new Delegate();

  attached(chart: IChartApi, series: ISeriesApi<SeriesType>) {
    this._chart = chart;
    this._series = series;
    const container = this._chart.chartElement();
    this._addMouseEventListener(container, 'mouseleave', this._mouseLeave);
    this._addMouseEventListener(container, 'mousemove', this._mouseMove);
    this._addMouseEventListener(container, 'click', this._mouseClick);
    // Changed: captured before the chart sees them, so a press on an alert
    // line can stop the chart from starting to scroll.
    this._addPointerListener(container, 'pointerdown', (event) => {
      const position = this._determineMousePosition(event);
      if (position) this._pressed.fire({ position, event });
    });
    this._addPointerListener(container, 'pointermove', (event) => {
      const position = this._determineMousePosition(event);
      if (position) this._pointerMoved.fire(position);
    });
    const releaseTypes: readonly ('pointerup' | 'pointercancel')[] = [
      'pointerup',
      'pointercancel',
    ];
    for (const type of releaseTypes) {
      this._addPointerListener(container, type, (event) => {
        const position = this._determineMousePosition(event);
        if (position) this._released.fire({ position, event });
      });
    }
  }

  /** Changed: added. */
  private _addPointerListener(
    target: HTMLDivElement,
    eventType: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel',
    handler: (event: PointerEvent) => void,
  ): void {
    target.addEventListener(eventType, handler, { capture: true });
    this._unSubscribers.push(() => {
      target.removeEventListener(eventType, handler, { capture: true });
    });
  }

  /** Changed: added. */
  public pressed(): ISubscription<PointerPress> {
    return this._pressed;
  }

  /** Changed: added. */
  public pointerMoved(): ISubscription<MousePosition> {
    return this._pointerMoved;
  }

  /** Changed: added. */
  public released(): ISubscription<PointerPress> {
    return this._released;
  }

  detached() {
    this._series = undefined;
    this._clicked.destroy();
    this._mouseMoved.destroy();
    this._pressed.destroy();
    this._pointerMoved.destroy();
    this._released.destroy();
    this._unSubscribers.forEach((unSub) => {
      unSub();
    });
    this._unSubscribers = [];
  }

  public clicked(): ISubscription<MousePosition | null> {
    return this._clicked;
  }

  public mouseMoved(): ISubscription<MousePosition | null> {
    return this._mouseMoved;
  }

  _addMouseEventListener(
    target: HTMLDivElement,
    eventType: 'mouseleave' | 'mousemove' | 'click',
    handler: (event: MouseEvent) => void,
  ): void {
    const boundMouseMoveHandler = handler.bind(this);
    target.addEventListener(eventType, boundMouseMoveHandler);
    const unSubscriber = () => {
      target.removeEventListener(eventType, boundMouseMoveHandler);
    };
    this._unSubscribers.push(unSubscriber);
  }

  _mouseLeave() {
    this._mouseMoved.fire(null);
  }
  _mouseMove(event: MouseEvent) {
    this._mouseMoved.fire(this._determineMousePosition(event));
  }
  _mouseClick(event: MouseEvent) {
    // Changed: a click with a modifier key is the host's.
    if (hasModifier(event)) return;
    this._clicked.fire(this._determineMousePosition(event));
  }

  _determineMousePosition(event: MouseEvent): MousePosition | null {
    if (!this._chart || !this._series) return null;
    const element = this._chart.chartElement();
    const chartContainerBox = element.getBoundingClientRect();
    const priceScaleWidth = this._series.priceScale().width();
    const timeScaleHeight = this._chart.timeScale().height();
    const x = event.clientX - chartContainerBox.x;
    const y = event.clientY - chartContainerBox.y;
    const overTimeScale = y > element.clientHeight - timeScaleHeight;
    const xPositionRelativeToPriceScale =
      element.clientWidth - priceScaleWidth - x;
    const overPriceScale = xPositionRelativeToPriceScale < 0;
    return {
      x,
      y,
      xPositionRelativeToPriceScale,
      overPriceScale,
      overTimeScale,
    };
  }
}
