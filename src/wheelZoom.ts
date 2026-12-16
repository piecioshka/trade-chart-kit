/**
 * Mouse wheel zoom of a chart, the way TradingView does it. The view is a span on a logical axis
 * (candle indexes, fractional). One point, the anchor, keeps its place on the screen while the span
 * grows or shrinks around it:
 *
 * - a plain wheel anchors the last candle with data, so only the left edge moves;
 * - Cmd (Ctrl) + wheel anchors the exact point under the cursor, so both edges move.
 *
 * An anchor outside the view falls back to the nearer edge. When an edge reaches the first candle or
 * the limit of the blank future, the zoom stops there instead of sliding the anchor.
 */

export interface Span {
  from: number;
  to: number;
}

export interface ZoomBounds {
  /** The leftmost logical position the view may show (the first candle). */
  min: number;
  /** The rightmost logical position a view of `span` candles may show. */
  maxRight: (span: number) => number;
  /** The most candles the view may show, where the chart cannot draw them narrower; no limit when left out. */
  maxSpan?: number;
}

/** Change of the span per wheel pixel: the span becomes span x e^(0.002 x pixels). */
export const WHEEL_ZOOM_RATE = 0.002;
/**
 * Price scale wheel zoom (the vertical axis, not the time span): the range becomes range x
 * e^(0.0015 x step), with each wheel step clamped to this many pixels.
 */
export const WHEEL_ZOOM = 0.0015;
export const MAX_WHEEL_STEP = 100;
/** Fewest candles a zoom-in leaves on the chart. */
export const MIN_VISIBLE_BARS = 5;
/** Largest share of the view the blank future after the last candle may take. */
export const FUTURE_SHARE = 0.9;

const LINE_PIXELS = 33;
const PAGE_PIXELS = 400;
const BISECTION_STEPS = 30;
const EPSILON = 0.01;

/** The vertical wheel move in pixels; browsers also report it in lines (1) and pages (2). */
export function wheelPixels(deltaY: number, deltaMode: number): number {
  if (deltaMode === 1) return deltaY * LINE_PIXELS;
  if (deltaMode === 2) return deltaY * PAGE_PIXELS;
  return deltaY;
}

/** Which kind of wheel move this is: a zoom around the last candle, around the cursor, or a pan. */
export function wheelIntent(event: {
  deltaX: number;
  deltaY: number;
  shiftKey: boolean;
  metaKey: boolean;
  ctrlKey: boolean;
}): 'zoom-last' | 'zoom-cursor' | 'pan' {
  if (event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) {
    return 'pan';
  }
  return event.metaKey || event.ctrlKey ? 'zoom-cursor' : 'zoom-last';
}

/**
 * The right edge a view of `span` candles may reach: the configured empty space after the last
 * candle, or up to `FUTURE_SHARE` of the view, whichever is larger. The half candle is the width of
 * the last candle itself.
 */
export function futureLimit(
  lastIndex: number,
  rightOffset: number,
): (span: number) => number {
  return (span) => lastIndex + Math.max(rightOffset, FUTURE_SHARE * span) + 0.5;
}

/** The largest span between `lo` (which fits) and `hi` (which does not) that still fits. */
function largestFit(
  lo: number,
  hi: number,
  fits: (span: number) => boolean,
): number {
  let low = lo;
  let high = hi;
  for (let i = 0; i < BISECTION_STEPS; i += 1) {
    const mid = (low + high) / 2;
    if (fits(mid)) low = mid;
    else high = mid;
  }
  return low;
}

/**
 * The view after a wheel move of `pixels` (positive zooms out) around `target`. The anchor keeps its
 * share of the view, so it stays at the same place on the screen; the new span is shortened until
 * both edges fit the bounds. A view that already reaches past a bound may stay there but not grow
 * further past it.
 */
export function zoomSpan(
  view: Span,
  target: number,
  pixels: number,
  bounds: ZoomBounds,
  minSpan: number = MIN_VISIBLE_BARS,
): Span {
  const span = view.to - view.from;
  if (!(span > 0) || !Number.isFinite(target)) return view;
  const anchor = Math.min(view.to, Math.max(view.from, target));
  const share = (anchor - view.from) / span;
  let next = span * Math.exp(pixels * WHEEL_ZOOM_RATE);
  // A view already narrower than the minimum may not shrink further, but may grow.
  next = Math.max(next, Math.min(span, minSpan));
  // One already wider than the maximum may not grow further, but may shrink.
  next = Math.min(next, Math.max(span, bounds.maxSpan ?? Infinity));

  const left = Math.min(bounds.min, view.from);
  if (share > 0) next = Math.min(next, (anchor - left) / share);

  const fits = (n: number): boolean =>
    anchor + (1 - share) * n <= Math.max(bounds.maxRight(n), view.to) + EPSILON;
  if (next > span && !fits(next)) next = largestFit(span, next, fits);

  const from = anchor - share * next;
  return { from, to: from + next };
}

/**
 * A view that reaches past the blank future limit, moved back left by the excess. Panning and new
 * candles go through this; the span stays.
 */
export function clampRight(
  view: Span,
  maxRight: (span: number) => number,
): Span {
  const limit = maxRight(view.to - view.from);
  const over = view.to - limit;
  if (over <= EPSILON) return view;
  return { from: view.from - over, to: limit };
}

/**
 * The fractional bar index under a pixel column of a pane `width` wide whose view is `edges`. The
 * last column maps to the right edge, so it stays exact where `coordinateToLogical` rounds up.
 */
export function cursorLogical(edges: Span, x: number, width: number): number {
  return edges.to - ((width - 1 - x) * (edges.to - edges.from)) / width;
}
