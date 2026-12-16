import { expect, test, type Page } from '@playwright/test';
import { nextFrames, openDemo, type BarScale } from './chart';

const HOUR = 3600;
/** Friday 2026-12-04 23:00 UTC: the bar after it opens on Saturday, or Monday without weekends. */
const FRIDAY_LAST = Date.UTC(2026, 11, 4, 23) / 1000;
const SATURDAY = Date.UTC(2026, 11, 5, 0) / 1000;
const MONDAY = Date.UTC(2026, 11, 7, 0) / 1000;

/** Hourly weekday bars up to Friday 23:00 UTC, as a host that drops the weekends sends them. */
async function loadWeekdayBars(page: Page) {
  await page.evaluate(
    ({ last, hour }) => {
      const kit = window.__kit;
      if (!kit) return;
      kit.setTimeframe(hour);
      kit.setCandles(
        Array.from({ length: 48 }, (_, index) => {
          const time = last - (47 - index) * hour;
          return {
            time,
            open: 80,
            high: 81,
            low: 79,
            close: 80.5,
            volume: 100,
          };
        }),
      );
    },
    { last: FRIDAY_LAST, hour: HOUR },
  );
  await nextFrames(page);
}

/** The time the core gives right of the newest bar, one bar after it. */
const timeAfterNewest = (page: Page) =>
  page.evaluate(() => {
    const kit = window.__kit;
    if (!kit) return null;
    // Method parameters are bivariant, so plain numbers stand in for the branded `Logical`.
    const scale: BarScale = kit.extensions.chart.timeScale();
    const x = scale.logicalToCoordinate(kit.extensions.candles().length);
    return x === null ? null : kit.extensions.timeAt(x);
  });

test('offSessionBars false skips the weekend right of the newest bar', async ({
  page,
}) => {
  await openDemo(page);
  await loadWeekdayBars(page);
  expect(await timeAfterNewest(page)).toBe(SATURDAY);
  await page.evaluate(() =>
    window.__kit?.setDisplay({ offSessionBars: false }),
  );
  expect(await timeAfterNewest(page)).toBe(MONDAY);
  await page.evaluate(() => window.__kit?.setDisplay({ offSessionBars: true }));
  expect(await timeAfterNewest(page)).toBe(SATURDAY);
});

const crosshairMode = (page: Page) =>
  page.evaluate(() => window.__kit?.extensions.chart.options().crosshair.mode);

test('the crosshair magnet sets the magnet mode and survives other changes', async ({
  page,
}) => {
  await openDemo(page);
  // 0 is `CrosshairMode.Normal`, 1 is `CrosshairMode.Magnet`.
  expect(await crosshairMode(page)).toBe(0);
  await page.evaluate(() =>
    window.__kit?.setDisplay({ crosshairMagnet: true }),
  );
  expect(await crosshairMode(page)).toBe(1);
  await page.evaluate(() => window.__kit?.setDisplay({ fontSize: 13 }));
  await page.getByRole('button', { name: 'Dark' }).click();
  expect(await crosshairMode(page)).toBe(1);
});

const priceOptions = (page: Page) =>
  page.evaluate(() => {
    const options = window.__kit?.extensions.priceSeries().options();
    if (!options) return null;
    const get = (key: string): unknown => Reflect.get(options, key);
    return {
      priceLineWidth: get('priceLineWidth'),
      priceLineStyle: get('priceLineStyle'),
      lineWidth: get('lineWidth'),
      lineStyle: get('lineStyle'),
      upColor: get('upColor'),
      visible: get('visible'),
      lastValueVisible: get('lastValueVisible'),
    };
  });

test('the last price line and the line chart take their width and dash', async ({
  page,
}) => {
  await openDemo(page);
  await page.evaluate(() =>
    window.__kit?.setDisplay({
      lastPriceLineWidth: 3,
      lastPriceLineDash: 'dotted',
    }),
  );
  // `LineStyle`: 0 solid, 3 large dashed, 4 sparse dotted.
  expect(await priceOptions(page)).toMatchObject({
    priceLineWidth: 3,
    priceLineStyle: 4,
  });
  await page.getByRole('button', { name: 'Dark' }).click();
  expect(await priceOptions(page)).toMatchObject({ priceLineWidth: 3 });

  await page.evaluate(() => {
    window.__kit?.setChartType('line');
    window.__kit?.setDisplay({ lineChartWidth: 4, lineChartDash: 'dashed' });
  });
  expect(await priceOptions(page)).toMatchObject({
    lineWidth: 4,
    lineStyle: 3,
    priceLineWidth: 3,
  });
});

test('priceVisible false hides the price on every chart type', async ({
  page,
}) => {
  await openDemo(page);
  await page.getByRole('button', { name: 'Hide price' }).click();
  expect(await priceOptions(page)).toMatchObject({
    upColor: 'transparent',
    lastValueVisible: false,
  });
  // A theme change keeps it hidden.
  await page.getByRole('button', { name: 'Dark' }).click();
  expect(await priceOptions(page)).toMatchObject({ upColor: 'transparent' });

  await page.evaluate(() => window.__kit?.setChartType('line'));
  expect(await priceOptions(page)).toMatchObject({ visible: false });

  await page.getByRole('button', { name: 'Show price' }).click();
  expect(await priceOptions(page)).toMatchObject({
    visible: true,
    lastValueVisible: true,
  });
});

/** Whether a pressed pointer pans the chart; the library keeps `handleScroll` as an object. */
const scrolls = (page: Page) =>
  page.evaluate(() => {
    const options = window.__kit?.extensions.chart.options();
    if (!options) return null;
    const scroll: unknown = options.handleScroll;
    return typeof scroll === 'object' && scroll !== null
      ? Boolean(Reflect.get(scroll, 'pressedMouseMove'))
      : Boolean(scroll);
  });

/** Presses the chart with an extension that takes the press. */
async function holdPress(page: Page) {
  await page.evaluate(() => {
    window.__kit?.extensions.onPointer('down', () => true);
  });
  const box = await page.locator('.trade-chart').boundingBox();
  if (!box) throw new Error('no chart');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  expect(await scrolls(page)).toBe(false);
}

test('a lost window focus releases a held press', async ({ page }) => {
  await openDemo(page);
  await holdPress(page);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  expect(await scrolls(page)).toBe(true);
  await page.mouse.up();
});

test('releaseInput ends a held press early', async ({ page }) => {
  await openDemo(page);
  await holdPress(page);
  await page.evaluate(() => window.__kit?.extensions.releaseInput());
  expect(await scrolls(page)).toBe(true);
  await page.mouse.up();
});
