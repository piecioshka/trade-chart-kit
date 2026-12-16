/**
 * The TradingView wheel zoom (`../wheelZoom.ts`) on the chart. The library's own wheel zoom keeps
 * the candle under the cursor, rounded to a candle; it is switched off and replaced by the core's
 * listener in the capture phase, which stops the event before the library sees it.
 *
 * The library's `fixRightEdge` would drop the empty space after the last candle and slide the
 * anchor, so it stays off: the right edge is clamped here instead (`clampRight`), on zoom and on
 * panning. The wheel over a price scale stretches or squeezes its prices instead.
 */

import type {
  DeepPartial,
  HandleScaleOptions,
  IChartApi,
  LogicalRange,
} from 'lightweight-charts';
import { PriceZoom } from '../math/priceZoom';
import {
  MAX_WHEEL_STEP,
  WHEEL_ZOOM,
  clampRight,
  cursorLogical,
  futureLimit,
  wheelIntent,
  wheelPixels,
  zoomSpan,
  type Span,
} from '../wheelZoom';

/**
 * The scale handling with this zoom: a plain `handleScale: true` would turn the library's back on.
 * The library writes into the options it is given, so pass it a copy of this.
 */
export const WHEEL_HANDLE_SCALE: DeepPartial<HandleScaleOptions> =
  Object.freeze({
    mouseWheel: false,
    pinch: true,
    axisPressedMouseMove: true,
    axisDoubleClickReset: true,
  });

/** How far the library pans per wheel pixel; Shift + wheel pans by the same amount. */
const PAN_PER_PIXEL = 0.8;

export interface WheelZoomOptions {
  /** Logical index of the last candle with data, -1 when there is none. */
  lastIndex: () => number;
  /** Empty candles the chart keeps after the last one (its `rightOffset`). */
  rightOffset: () => number;
}

export interface WheelZoom {
  /** Handles a wheel event in the capture phase; true when it zoomed or panned. */
  handle(event: WheelEvent): boolean;
  detach(): void;
}

/*
 * The library's logical range runs between the centers of the edge candles, while the screen also
 * shows half a candle beyond each of them. The zoom keeps screen shares, so it works on the screen
 * edges.
 */
const edgesOf = (range: Span): Span => ({
  from: range.from - 0.5,
  to: range.to + 0.5,
});
const rangeOf = (edges: Span): Span => ({
  from: edges.from + 0.5,
  to: edges.to - 0.5,
});

/**
 * The candles of a view at the library's narrowest spacing. Given a wider range, the library keeps
 * its right edge and the spacing, which slides the candles left.
 */
function widestSpan(chart: IChartApi): number {
  const timeScale = chart.timeScale();
  return timeScale.width() / timeScale.options().minBarSpacing;
}

/** The price scale under the pointer, if the wheel is over one. */
function priceScaleAt(chart: IChartApi, { clientX, clientY }: WheelEvent) {
  const pane = chart.panes().findIndex((item) => {
    const row = item.getHTMLElement()?.getBoundingClientRect();
    return row !== undefined && clientY >= row.top && clientY < row.bottom;
  });
  if (pane < 0) return null;
  const scale = chart.priceScale('right', pane);
  const right = chart.chartElement().getBoundingClientRect().right;
  return clientX < right - scale.width() ? null : scale;
}

/** The wheel over a price scale stretches or squeezes its prices. */
function zoomPrices(
  chart: IChartApi,
  priceZoom: PriceZoom,
  event: WheelEvent,
): boolean {
  const scale = priceScaleAt(chart, event);
  if (!scale) return false;
  const step = Math.max(
    -MAX_WHEEL_STEP,
    Math.min(MAX_WHEEL_STEP, event.deltaY),
  );
  if (step !== 0) priceZoom.zoom(scale, Math.exp(step * WHEEL_ZOOM));
  return true;
}

export function createWheelZoom(
  chart: IChartApi,
  options: WheelZoomOptions,
): WheelZoom {
  const element = chart.chartElement();
  const timeScale = chart.timeScale();
  const priceZoom = new PriceZoom();
  chart.applyOptions({
    handleScale: { ...WHEEL_HANDLE_SCALE },
    timeScale: { fixRightEdge: false },
  });

  const limit = () => futureLimit(options.lastIndex(), options.rightOffset());

  /*
   * The library applies a new range only in its next frame, and a fast wheel sends several events
   * per frame: each must start from the range the previous one set, or steps are lost.
   */
  let pending: Span | null = null;
  const current = (): Span | null =>
    pending ?? timeScale.getVisibleLogicalRange();

  const apply = (edges: Span): void => {
    const view = rangeOf(edges);
    pending = view;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (pending === view) pending = null;
      });
    });
    timeScale.setVisibleLogicalRange({ from: view.from, to: view.to });
  };

  /*
   * The exact logical position under the cursor, from the screen edges of the view the zoom starts
   * from (also a pending one): `coordinateToLogical` rounds up to a whole candle.
   */
  const anchorAt = (clientX: number, edges: Span): number | null => {
    const width = timeScale.width();
    if (!(width > 0)) return null;
    const left = chart.priceScale('left').width();
    const x = clientX - element.getBoundingClientRect().left - left;
    return cursorLogical(edges, x, width);
  };

  const pan = (event: WheelEvent, edges: Span): void => {
    const pixels = wheelPixels(event.deltaY, event.deltaMode);
    const bars = (pixels * PAN_PER_PIXEL) / timeScale.options().barSpacing;
    apply(
      clampRight({ from: edges.from + bars, to: edges.to + bars }, limit()),
    );
  };

  const zoomTime = (event: WheelEvent): boolean => {
    const intent = wheelIntent(event);
    // A sideways swipe stays with the library, which pans the chart.
    if (intent === 'pan' && event.deltaX !== 0) return false;
    const range = current();
    const last = options.lastIndex();
    if (range === null || last < 0 || event.deltaY === 0) return false;
    const edges = edgesOf(range);
    if (intent === 'pan') {
      pan(event, edges);
      return true;
    }
    const target =
      intent === 'zoom-cursor'
        ? (anchorAt(event.clientX, edges) ?? last)
        : last;
    const pixels = wheelPixels(event.deltaY, event.deltaMode);
    const bounds = { min: -0.5, maxRight: limit(), maxSpan: widestSpan(chart) };
    apply(zoomSpan(edges, target, pixels, bounds));
    return true;
  };

  const handle = (event: WheelEvent): boolean => {
    if (!zoomPrices(chart, priceZoom, event) && !zoomTime(event)) return false;
    // The chart would zoom the time as well, and a pinch the whole page.
    event.preventDefault();
    event.stopPropagation();
    return true;
  };

  // Panning (drag, sideways swipe) may not reach past the blank future limit either.
  const onRange = (range: LogicalRange | null): void => {
    if (range === null || pending !== null || options.lastIndex() < 0) return;
    const edges = edgesOf(range);
    const clamped = clampRight(edges, limit());
    if (clamped.to !== edges.to) apply(clamped);
  };
  timeScale.subscribeVisibleLogicalRangeChange(onRange);

  return {
    handle,
    detach: () => {
      timeScale.unsubscribeVisibleLogicalRangeChange(onRange);
      chart.applyOptions({ handleScale: { mouseWheel: true } });
    },
  };
}
