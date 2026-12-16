import { describe, expect, it } from 'vitest';
import {
  clampRight,
  cursorLogical,
  futureLimit,
  wheelIntent,
  wheelPixels,
  zoomSpan,
  type Span,
  type ZoomBounds,
} from './wheelZoom';

/** 200 candles (0-199), 8 empty candles after the last one at most, or 90% of the view. */
const LAST = 199;
const BOUNDS: ZoomBounds = { min: -0.5, maxRight: futureLimit(LAST, 8) };

/** Where a logical point lands on a 1000 px wide screen showing `view`. */
function screenX(view: Span, logical: number): number {
  return ((logical - view.from) / (view.to - view.from)) * 1000;
}

function wheel(view: Span, target: number, pixels: number, times: number) {
  let next = view;
  for (let i = 0; i < times; i += 1) {
    next = zoomSpan(next, target, pixels, BOUNDS);
  }
  return next;
}

describe('wheelPixels', () => {
  it('converts lines and pages to pixels', () => {
    expect(wheelPixels(3, 0)).toBe(3);
    expect(wheelPixels(3, 1)).toBe(99);
    expect(wheelPixels(1, 2)).toBe(400);
  });
});

describe('wheelIntent', () => {
  const base = {
    deltaX: 0,
    deltaY: 100,
    shiftKey: false,
    metaKey: false,
    ctrlKey: false,
  };

  it('zooms around the last candle on a plain wheel', () => {
    expect(wheelIntent(base)).toBe('zoom-last');
  });

  it('zooms around the cursor with Cmd or Ctrl', () => {
    expect(wheelIntent({ ...base, metaKey: true })).toBe('zoom-cursor');
    expect(wheelIntent({ ...base, ctrlKey: true })).toBe('zoom-cursor');
  });

  it('pans with Shift and on a sideways swipe', () => {
    expect(wheelIntent({ ...base, shiftKey: true })).toBe('pan');
    expect(wheelIntent({ ...base, deltaX: 120, deltaY: 10 })).toBe('pan');
  });
});

describe('zoomSpan', () => {
  const view: Span = { from: 100, to: LAST + 8.5 };

  it('keeps the last candle in place and moves only the left edge', () => {
    const before = screenX(view, LAST);
    const zoomedIn = wheel(view, LAST, -100, 5);
    expect(screenX(zoomedIn, LAST)).toBeCloseTo(before, 6);
    expect(zoomedIn.from).toBeGreaterThan(view.from);
    const zoomedOut = wheel(view, LAST, 100, 2);
    expect(screenX(zoomedOut, LAST)).toBeCloseTo(before, 6);
    expect(zoomedOut.from).toBeLessThan(view.from);
  });

  it('keeps the exact fractional point under the cursor', () => {
    const target = 140.37;
    const before = screenX(view, target);
    const zoomedIn = wheel(view, target, -60, 5);
    expect(screenX(zoomedIn, target)).toBeCloseTo(before, 6);
    expect(zoomedIn.from).toBeGreaterThan(view.from);
    expect(zoomedIn.to).toBeLessThan(view.to);
  });

  it('is reversible', () => {
    const back = zoomSpan(zoomSpan(view, 150, -80, BOUNDS), 150, 80, BOUNDS);
    expect(back.from).toBeCloseTo(view.from, 6);
    expect(back.to).toBeCloseTo(view.to, 6);
  });

  it('uses the nearer edge for an anchor outside the view', () => {
    const zoomed = zoomSpan(view, 500, -100, BOUNDS);
    expect(zoomed.to).toBeCloseTo(view.to, 6);
    const left = zoomSpan(view, -50, -100, BOUNDS);
    expect(left.from).toBeCloseTo(view.from, 6);
  });

  it('stops at the first candle without moving the anchor', () => {
    const before = screenX(view, LAST);
    const zoomed = wheel(view, LAST, 200, 20);
    expect(zoomed.from).toBeCloseTo(BOUNDS.min, 6);
    expect(screenX(zoomed, LAST)).toBeCloseTo(before, 6);
    const again = zoomSpan(zoomed, LAST, 200, BOUNDS);
    expect(again).toEqual(zoomed);
  });

  it('stops at the blank future limit without moving the anchor', () => {
    const target = 190;
    const before = screenX(view, target);
    const zoomed = wheel(view, target, 200, 30);
    const span = zoomed.to - zoomed.from;
    expect(zoomed.to).toBeLessThanOrEqual(BOUNDS.maxRight(span) + 0.02);
    expect(screenX(zoomed, target)).toBeCloseTo(before, 6);
  });

  it('stops at the widest span without moving the anchor', () => {
    const bounds: ZoomBounds = { ...BOUNDS, maxSpan: 150 };
    const before = screenX(view, LAST);
    let zoomed = view;
    for (let i = 0; i < 20; i += 1) {
      zoomed = zoomSpan(zoomed, LAST, 100, bounds);
    }
    expect(zoomed.to - zoomed.from).toBeCloseTo(150, 6);
    expect(screenX(zoomed, LAST)).toBeCloseTo(before, 6);
  });

  it('keeps the span of a view already wider than the widest span', () => {
    const bounds: ZoomBounds = { ...BOUNDS, maxSpan: 50 };
    const zoomed = zoomSpan(view, LAST, 100, bounds);
    expect(zoomed.from).toBeCloseTo(view.from, 6);
    expect(zoomed.to).toBeCloseTo(view.to, 6);
  });

  it('leaves at least five candles', () => {
    const zoomed = wheel(view, LAST, -500, 40);
    expect(zoomed.to - zoomed.from).toBeCloseTo(5, 6);
  });

  it('follows the zoom rate', () => {
    const zoomed = zoomSpan({ from: 0, to: 100 }, 100, 100, {
      min: -1000,
      maxRight: () => 1000,
    });
    expect(zoomed.to - zoomed.from).toBeCloseTo(100 * Math.exp(0.2), 6);
  });
});

describe('clampRight', () => {
  it('moves a view past the future limit back, keeping its span', () => {
    const limit = futureLimit(LAST, 8);
    const out = clampRight({ from: 190, to: 300 }, limit);
    expect(out.to).toBeCloseTo(limit(110), 6);
    expect(out.to - out.from).toBeCloseTo(110, 6);
  });

  it('allows 90% of the view as blank future', () => {
    const limit = futureLimit(LAST, 8);
    expect(limit(100)).toBeCloseTo(LAST + 90.5, 6);
    expect(limit(5)).toBeCloseTo(LAST + 8.5, 6);
  });
});

describe('cursorLogical', () => {
  const edges: Span = { from: 9.5, to: 109.5 };

  it('puts the last pixel column at the right edge', () => {
    expect(cursorLogical(edges, 499, 500)).toBe(109.5);
  });

  it('puts a pixel left of the pane at the left edge', () => {
    expect(cursorLogical(edges, -1, 500)).toBe(9.5);
  });

  it('keeps the fraction instead of rounding to a bar', () => {
    expect(cursorLogical(edges, 249.5, 500)).toBeCloseTo(59.6, 6);
  });
});
