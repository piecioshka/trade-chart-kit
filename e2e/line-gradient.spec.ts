import { expect, test, type Page } from '@playwright/test';
import { nextFrames, openDemo } from './chart';

const FROM = '#4a90e2';
const TO = '#9b30ff';

/** The colors of the price points at the lowest and the highest close in view. */
async function endColors(page: Page) {
  await nextFrames(page);
  return page.evaluate(() => {
    const kit = window.__kit;
    const range = kit?.extensions.chart.timeScale().getVisibleLogicalRange();
    if (!kit || !range) return null;
    const points = kit.extensions.priceSeries().data();
    const inView = points
      .slice(Math.max(0, Math.floor(range.from)), Math.ceil(range.to) + 1)
      .map((point) => ({
        value: Number(Reflect.get(point, 'value')),
        color: String(Reflect.get(point, 'color')),
      }))
      .sort((a, b) => a.value - b.value);
    return { low: inView.at(0)?.color, high: inView.at(-1)?.color };
  });
}

const showGradient = (page: Page) =>
  page.evaluate(() => {
    window.__kit?.setChartType('line');
    window.__kit?.setDisplay({ lineChartGradient: true });
  });

test('the gradient spans the bars in view and follows panning', async ({
  page,
}) => {
  await openDemo(page);
  await showGradient(page);
  expect(await endColors(page)).toEqual({ low: FROM, high: TO });

  await page.evaluate(() => {
    window.__kit?.extensions.chart
      .timeScale()
      .setVisibleLogicalRange({ from: 40, to: 70 });
  });
  expect(await endColors(page)).toEqual({ low: FROM, high: TO });
});

test('a live price past the range moves the ends of the gradient', async ({
  page,
}) => {
  await openDemo(page);
  await showGradient(page);
  await page.evaluate(() => {
    const kit = window.__kit;
    const candles = kit?.extensions.candles() ?? [];
    const last = candles.at(-1);
    if (!kit || !last) return;
    const close = Math.max(...candles.map((candle) => candle.high)) + 5;
    kit.setCandles([...candles.slice(0, -1), { ...last, close, high: close }]);
  });
  expect(await endColors(page)).toEqual({ low: FROM, high: TO });
});

test('the gradient survives a theme and a type change and turns off', async ({
  page,
}) => {
  await openDemo(page);
  await showGradient(page);
  await page.getByRole('button', { name: 'Dark' }).click();
  await page.evaluate(() => window.__kit?.setChartType('step'));
  expect(await endColors(page)).toEqual({ low: FROM, high: TO });

  await page.evaluate(() =>
    window.__kit?.setDisplay({ lineChartGradient: false }),
  );
  expect(await endColors(page)).toEqual({
    low: 'undefined',
    high: 'undefined',
  });
});
