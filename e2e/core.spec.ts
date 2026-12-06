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

test('the crosshair label follows the time zone', async ({ page }) => {
  await openDemo(page);
  const time = Date.UTC(2026, 11, 6, 9, 0) / 1000;
  const label = () =>
    page.evaluate((at) => {
      const kit = window.__kit;
      if (!kit) return '';
      kit.showCrosshairAt(at);
      const format = kit.extensions.chart.options().localization.timeFormatter;
      // The page has plain seconds where the library types its branded time.
      return format ? String(Reflect.apply(format, undefined, [at])) : '';
    }, time);

  await page.getByLabel('Time zone').selectOption('Europe/Warsaw');
  expect(await label()).toContain('2026-12-06 10:00');
  await page.getByLabel('Time zone').selectOption('UTC');
  expect(await label()).toContain('2026-12-06 09:00');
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
