import { expect, test, type Page } from '@playwright/test';
import { CHART_PALETTES } from '../src/palette';
import {
  collectErrors,
  newestCandlePoint,
  nextFrames,
  openDemo,
  visibleRange,
  type Range,
} from './chart';

const candleCount = (page: Page) =>
  page.evaluate(() => window.__kit?.extensions.candles().length ?? -1);

/** The chart image as a data URL, without the crosshair. */
const screenshotUrl = async (page: Page) => {
  await nextFrames(page);
  return page.evaluate(() => window.__kit?.screenshot().toDataURL() ?? '');
};

test('renders one chart inside .trade-chart without errors', async ({
  page,
}) => {
  const errors = collectErrors(page);
  await openDemo(page);
  const chart = page.locator('.trade-chart');
  await expect(chart).toHaveCount(1);
  await expect(chart.locator('.tv-lightweight-charts')).toHaveCount(1);
  await expect(chart.locator('canvas').first()).toBeVisible();
  expect(await candleCount(page)).toBe(500);
  expect(errors).toEqual([]);
});

test('grows from no candles one bar at a time', async ({ page }) => {
  const errors = collectErrors(page);
  await openDemo(page, '?candles=0');
  expect(await candleCount(page)).toBe(0);
  const addBar = page.getByRole('button', { name: 'Add bar' });
  await addBar.click();
  expect(await candleCount(page)).toBe(1);
  for (let i = 0; i < 20; i += 1) await addBar.click();
  expect(await candleCount(page)).toBe(21);
  expect(errors).toEqual([]);
});

/** Both edges of the view moved by `bars` candles. */
function expectShift(before: Range, after: Range, bars: number) {
  expect(after.from - before.from).toBeCloseTo(bars, 2);
  expect(after.to - before.to).toBeCloseTo(bars, 2);
}

/** A Ctrl + wheel zoom-in around the newest candle, which stays in view. */
async function zoomInAtNewest(page: Page) {
  const point = await newestCandlePoint(page);
  await page.mouse.move(point.x, point.y);
  await page.keyboard.down('Control');
  for (let i = 0; i < 5; i += 1) await page.mouse.wheel(0, -100);
  await page.keyboard.up('Control');
}

test('keeps the view on the same candles through ticks, new bars and older history', async ({
  page,
}) => {
  await openDemo(page);
  await zoomInAtNewest(page);
  const zoomed = await visibleRange(page);
  // The newest bar has to be in view for a new bar to shift the view.
  expect(zoomed.to).toBeGreaterThanOrEqual((await candleCount(page)) - 1);

  await page.getByRole('button', { name: 'Tick' }).click();
  const ticked = await visibleRange(page);
  expect(Math.abs(ticked.from - zoomed.from)).toBeLessThan(0.01);
  expect(Math.abs(ticked.to - zoomed.to)).toBeLessThan(0.01);

  await page.getByRole('button', { name: 'Add bar' }).click();
  const added = await visibleRange(page);
  expectShift(ticked, added, 1);

  await page.getByRole('button', { name: 'Prepend' }).click();
  expectShift(added, await visibleRange(page), 100);
});

test('the dark theme paints the dark background', async ({ page }) => {
  await openDemo(page);
  await page.getByRole('button', { name: 'Dark' }).click();
  await nextFrames(page);
  const pixel = await page.evaluate(() => {
    const canvas = window.__kit?.screenshot();
    const data = canvas?.getContext('2d')?.getImageData(5, 5, 1, 1).data;
    return data ? [data[0], data[1], data[2]] : [];
  });
  const hex = CHART_PALETTES.dark.background;
  const expected = [1, 3, 5].map((start) =>
    Number.parseInt(hex.slice(start, start + 2), 16),
  );
  expect(pixel).toEqual(expected);
});

/** Moves the real pointer onto the bar that opens at `time`. */
async function pointAtBar(page: Page, time: number) {
  await nextFrames(page);
  const point = await page.evaluate((at) => {
    const chart = window.__kit?.extensions.chart;
    if (!chart) return null;
    const element = chart.chartElement().getBoundingClientRect();
    // The page has plain seconds where the library types its branded time.
    const scale = chart.timeScale();
    const x: unknown = Reflect.apply(scale.timeToCoordinate, scale, [at]);
    return typeof x === 'number'
      ? { x: element.left + x, y: element.top + element.height / 3 }
      : null;
  }, time);
  if (point === null) throw new Error('the bar is not in view');
  await page.mouse.move(point.x, point.y);
}

/** The time the crosshair reported and the label the chart draws for it. */
const crosshairLabel = (page: Page) =>
  page.evaluate(() => {
    const time = window.__crosshair?.time ?? null;
    const label =
      time === null ? '' : (window.__kit?.formatCrosshairTime(time) ?? '');
    return { time, label };
  });

test('the crosshair label follows the time zone', async ({ page }) => {
  await openDemo(page);
  const time = Date.UTC(2026, 11, 6, 9, 0) / 1000;
  await page.getByLabel('Time zone').selectOption('Europe/Warsaw');
  await pointAtBar(page, time);
  // The label is drawn on the canvas, so it is read through the formatter the chart draws it with.
  expect(await crosshairLabel(page)).toEqual({
    time,
    label: 'Sun 2026-12-06 10:00',
  });

  await page.getByLabel('Time zone').selectOption('UTC');
  await pointAtBar(page, time + 300);
  await pointAtBar(page, time);
  expect(await crosshairLabel(page)).toEqual({
    time,
    label: 'Sun 2026-12-06 09:00',
  });
});

test('a theme change keeps the price series and what extensions put on it', async ({
  page,
}) => {
  await openDemo(page);
  await page.evaluate(() => {
    const kit = window.__kit;
    if (!kit) return;
    kit.setChartType('line');
    const series = kit.extensions.priceSeries();
    series.createPriceLine({ price: 80, color: '#ff00ff', id: 'raw' });
    let changes = 0;
    kit.extensions.onPriceSeriesChange(() => {
      changes += 1;
    });
    Reflect.set(window, '__probe', { series, changes: () => changes });
  });
  await page.getByRole('button', { name: 'Dark' }).click();
  const state = await page.evaluate(() => {
    const probe: unknown = Reflect.get(window, '__probe');
    const series = window.__kit?.extensions.priceSeries();
    if (!series || typeof probe !== 'object' || probe === null) return null;
    return {
      same: Reflect.get(probe, 'series') === series,
      changes: Number(Reflect.apply(Reflect.get(probe, 'changes'), null, [])),
      raw: series.priceLines().filter((line) => line.options().id === 'raw')
        .length,
    };
  });
  expect(state).toEqual({ same: true, changes: 0, raw: 1 });
});

test('panes and the core come off twice without errors', async ({ page }) => {
  const errors = collectErrors(page);
  await openDemo(page);
  const panes = await page.evaluate(() => {
    const kit = window.__kit;
    if (!kit) return [];
    const pane = kit.extensions.addPane(1);
    const count = () => kit.extensions.chart.panes().length;
    const added = count();
    pane.remove();
    pane.remove();
    const removed = count();
    kit.destroy();
    kit.destroy();
    pane.remove();
    return [added, removed];
  });
  expect(panes).toEqual([2, 1]);
  expect(errors).toEqual([]);
});

test('draws markers and price lines', async ({ page }) => {
  await openDemo(page);
  const before = await screenshotUrl(page);
  await page.evaluate(() => {
    const kit = window.__kit;
    const last = kit?.extensions.candles().at(-1);
    if (!kit || !last) return;
    kit.setMarkers([
      {
        time: last.time,
        position: 'aboveBar',
        shape: 'arrowDown',
        color: '#ff0000',
        text: 'M',
      },
    ]);
  });
  expect(await screenshotUrl(page)).not.toBe(before);

  const lines = (price: number) =>
    page.evaluate((at) => {
      const kit = window.__kit;
      if (!kit) return -1;
      kit.setPriceLines(
        Number.isNaN(at)
          ? []
          : [{ id: 'pm', price: at, color: '#ff9800', title: 'PM' }],
      );
      // The high and low lines of the core are price lines too.
      return kit.extensions
        .priceSeries()
        .priceLines()
        .filter((line) => line.options().id === 'pm').length;
    }, price);
  expect(await lines(100)).toBe(1);
  // The same id replaces the line instead of adding another.
  expect(await lines(101)).toBe(1);
  expect(await lines(Number.NaN)).toBe(0);
});

test('an extension that handles the wheel stops the core zoom', async ({
  page,
}) => {
  await openDemo(page);
  await page.evaluate(() => {
    window.__kit?.extensions.onWheel(() => true);
  });
  const point = await newestCandlePoint(page);
  await page.mouse.move(point.x - 100, point.y);
  const before = await visibleRange(page);
  for (let i = 0; i < 5; i += 1) await page.mouse.wheel(0, -100);
  const after = await visibleRange(page);
  expect(after.to - after.from).toBeCloseTo(before.to - before.from, 3);
});

test('the separator row below the main pane has no price', async ({ page }) => {
  await openDemo(page);
  await nextFrames(page);
  const prices = await page.evaluate(() => {
    const kit = window.__kit;
    if (!kit) throw new Error('the core is not exposed');
    const height = kit.extensions.chart.panes()[0]?.getHeight() ?? 0;
    return [height - 1, height].map((y) => kit.extensions.priceAt(10, y));
  });
  expect(prices[0]).not.toBeNull();
  expect(prices[1]).toBeNull();
});
