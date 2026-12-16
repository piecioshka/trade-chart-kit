import { expect, test, type Page } from '@playwright/test';
import {
  newestCandlePoint,
  nextFrames,
  openDemo,
  type BarScale,
} from './chart';

/*
 * The TradingView wheel: a plain wheel keeps the newest candle in place, Cmd (Ctrl) + wheel keeps
 * the exact point under the cursor. The candles are pixels on a canvas, so the specs ask the
 * library (the core is exposed by the demo) where a candle is drawn.
 */

const STEPS = 5;

interface Reading {
  /** X of the newest candle in the pane, in pixels. */
  lastX: number;
  /** Logical position (fractional candle) under the given client X. */
  logical: number;
  /** Width of the view in candles. */
  span: number;
}

/** Where the library draws the newest candle and which logical position lies under `clientX`. */
async function readChart(page: Page, clientX: number): Promise<Reading> {
  await nextFrames(page);
  return page.evaluate((x) => {
    const kit = window.__kit;
    if (!kit) throw new Error('the core is not exposed');
    const { chart } = kit.extensions;
    const lengths = (chart.panes()[0]?.getSeries() ?? []).map(
      (series) => series.data().length,
    );
    const last = Math.max(...lengths) - 1;
    const scale: BarScale = chart.timeScale();
    const left = chart.priceScale('left').width();
    const paneX = x - chart.chartElement().getBoundingClientRect().left - left;
    const range = scale.getVisibleLogicalRange();
    // `coordinateToLogical` rounds up to a whole candle; add the fraction from the candle center.
    const whole = scale.coordinateToLogical(paneX);
    const center = whole === null ? null : scale.logicalToCoordinate(whole);
    return {
      lastX: scale.logicalToCoordinate(last) ?? Number.NaN,
      logical:
        whole === null || center === null
          ? Number.NaN
          : whole + (paneX - center) / scale.options().barSpacing,
      span: range === null ? Number.NaN : range.to - range.from,
    };
  }, clientX);
}

async function wheel(page: Page, deltaY: number, modifier?: 'Control') {
  if (modifier) await page.keyboard.down(modifier);
  for (let i = 0; i < STEPS; i += 1) {
    await page.mouse.wheel(0, deltaY);
  }
  if (modifier) await page.keyboard.up(modifier);
}

/** A plain wheel changes the span and keeps the newest candle where it is. */
async function checkPlainWheel(page: Page, x: number) {
  for (const delta of [-100, 100]) {
    const before = await readChart(page, x);
    await wheel(page, delta);
    const after = await readChart(page, x);
    expect(Math.abs(after.span - before.span)).toBeGreaterThan(1);
    expect(Math.abs(after.lastX - before.lastX)).toBeLessThan(1);
  }
}

/** Ctrl + wheel changes the span and keeps the exact point under the cursor. */
async function checkCursorWheel(page: Page, x: number) {
  for (const delta of [-100, 100]) {
    const before = await readChart(page, x);
    await wheel(page, delta, 'Control');
    const after = await readChart(page, x);
    expect(Math.abs(after.span - before.span)).toBeGreaterThan(1);
    // Snapping the anchor to a whole candle drifts it by a quarter of a candle or more.
    expect(Math.abs(after.logical - before.logical)).toBeLessThan(0.15);
  }
}

test('the demo chart zooms like TradingView', async ({ page }) => {
  await openDemo(page);
  const box = await page.locator('.trade-chart').boundingBox();
  if (box === null) throw new Error('no chart');
  // Whole pixels: wheel events carry whole client coordinates, so a fractional X would read
  // another point than the one the zoom keeps.
  const at = (share: number) => Math.round(box.x + box.width * share);
  const y = box.y + box.height / 2;
  await page.mouse.move(at(0.4), y);
  await checkPlainWheel(page, at(0.4));
  // Several points: how far a whole-candle anchor drifts depends on the fraction under the cursor.
  for (const share of [0.25, 0.4, 0.55, 0.7]) {
    await page.mouse.move(at(share), y);
    await checkCursorWheel(page, at(share));
  }
});

/*
 * With a long history the candles reach the library's narrowest spacing before the first candle
 * comes into view. The library keeps the right edge it is given and narrows nothing, so a zoom
 * past that point would slide the candles left.
 */
test('zooming out a long history stops at the narrowest candles', async ({
  page,
}) => {
  await openDemo(page, '?candles=5000');
  const box = await page.locator('.trade-chart').boundingBox();
  if (box === null) throw new Error('no chart');
  const x = Math.round(box.x + box.width * 0.4);
  await page.mouse.move(x, box.y + box.height / 2);
  const before = await readChart(page, x);
  for (let i = 0; i < 5; i += 1) await wheel(page, 100);
  const narrowest = await readChart(page, x);
  expect(narrowest.span).toBeGreaterThan(before.span * 2);
  expect(Math.abs(narrowest.lastX - before.lastX)).toBeLessThan(1);
  await wheel(page, 100, 'Control');
  const after = await readChart(page, x);
  expect(Math.abs(after.lastX - before.lastX)).toBeLessThan(1);
});

/** The newest candle is drawn inside the chart. */
async function expectNewestInView(page: Page) {
  await nextFrames(page);
  const point = await newestCandlePoint(page);
  const box = await page.locator('.trade-chart').boundingBox();
  if (box === null) throw new Error('no chart');
  expect(point.x).toBeGreaterThanOrEqual(box.x);
  expect(point.x).toBeLessThanOrEqual(box.x + box.width);
}

test('the newest candle stays in view while the chart resizes', async ({
  page,
}) => {
  await openDemo(page);
  const widths = [1280, 1100, 900, 700, 800, 1000, 1200];
  const started = Date.now();
  // Some 3 seconds of resizing, which the chart follows through its ResizeObserver.
  while (Date.now() - started < 3000) {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 720 });
      await expectNewestInView(page);
    }
  }
});
