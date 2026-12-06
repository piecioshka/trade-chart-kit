import { expect, test, type Page } from '@playwright/test';
import { defaultStyle, type ChartDrawing } from '../src/drawings/model';
import { collectErrors, nextFrames, openDemo } from './chart';

/** A color nothing else on the demo chart uses. */
const COLOR = '#ff00ff';

interface Probe {
  id: string;
  x: number;
  y: number;
}

/** Bars and prices of the demo chart that the drawings are placed on. */
interface Frame {
  /** Index of the newest bar. */
  last: number;
  /** Open time of the bar at an index from the newest: `times[n]` is `last - n`. */
  times: number[];
  step: number;
  top: number;
  low: number;
}

async function readFrame(page: Page): Promise<Frame> {
  return page.evaluate(() => {
    const kit = window.__kit;
    if (!kit) throw new Error('the core is not exposed');
    const series = kit.extensions.priceSeries();
    const candles = kit.extensions.candles();
    const times = candles.map((candle) => candle.time).reverse();
    const height = kit.extensions.chart.panes()[0]?.getHeight() ?? 0;
    return {
      last: candles.length - 1,
      times,
      step: (times[0] ?? 0) - (times[1] ?? 0),
      top: series.coordinateToPrice(40) ?? 0,
      low: series.coordinateToPrice(height - 40) ?? 0,
    };
  });
}

/** Main-pane pixels of a bar index and a price. */
async function toPixels(
  page: Page,
  points: { bar: number; price: number }[],
): Promise<{ x: number; y: number }[]> {
  return page.evaluate((list) => {
    const kit = window.__kit;
    if (!kit) throw new Error('the core is not exposed');
    const series = kit.extensions.priceSeries();
    // Method parameters are bivariant, so plain numbers stand in for the branded `Logical`.
    const scale: { logicalToCoordinate(logical: number): number | null } =
      kit.extensions.chart.timeScale();
    return list.map(({ bar, price }) => ({
      x: scale.logicalToCoordinate(bar) ?? Number.NaN,
      y: series.priceToCoordinate(price) ?? Number.NaN,
    }));
  }, points);
}

/**
 * A trend line, a horizontal line and a rectangle whose second point lies five bars past the
 * newest one, with a point on each in main-pane pixels.
 */
async function placeDrawings(page: Page): Promise<Probe[]> {
  const { last, times, step, top, low } = await readFrame(page);
  const middle = (top + low) / 2;
  const time = (back: number) => times[back] ?? 0;
  const drawing = (
    id: string,
    kind: 'trend' | 'hline' | 'rectangle',
    points: ChartDrawing['points'],
  ): ChartDrawing => ({
    id,
    kind,
    points,
    style: { ...defaultStyle(kind), color: COLOR },
    text: '',
  });
  const drawings = [
    drawing('trend', 'trend', [
      { time: time(60), price: top },
      { time: time(40), price: top },
    ]),
    drawing('hline', 'hline', [{ time: time(50), price: middle }]),
    drawing('rectangle', 'rectangle', [
      { time: time(10), price: (middle + low) / 2 },
      { time: time(0) + 5 * step, price: low },
    ]),
  ];
  await page.evaluate((list) => window.__kit?.setDrawings(list), drawings);
  // The rectangle is probed on its lower edge, right of the newest bar.
  const pixels = await toPixels(page, [
    { bar: last - 50, price: top },
    { bar: last - 30, price: middle },
    { bar: last + 2, price: low },
  ]);
  return drawings.map(({ id }, index) => ({
    id,
    x: pixels[index]?.x ?? Number.NaN,
    y: pixels[index]?.y ?? Number.NaN,
  }));
}

/** Whether the chart image has the drawing color within a pixel of a point. */
async function drawnAt(page: Page, x: number, y: number): Promise<boolean> {
  await nextFrames(page);
  return page.evaluate(
    ({ px, py }) => {
      const kit = window.__kit;
      if (!kit) throw new Error('the core is not exposed');
      const canvas = kit.screenshot();
      const element = kit.extensions.chart.chartElement();
      const ratio = canvas.width / element.clientWidth;
      const context = canvas.getContext('2d');
      if (!context) return false;
      const left = kit.extensions.chart.priceScale('left').width();
      const size = Math.ceil(2 * ratio) + 1;
      const { data } = context.getImageData(
        Math.round((left + px) * ratio) - Math.floor(size / 2),
        Math.round(py * ratio) - Math.floor(size / 2),
        size,
        size,
      );
      for (let index = 0; index < data.length; index += 4) {
        const [red = 0, green = 0, blue = 0] = data.slice(index, index + 3);
        if (red > 180 && green < 100 && blue > 180) return true;
      }
      return false;
    },
    { px: x, py: y },
  );
}

test('draws a trend line, a horizontal line and a rectangle past the newest bar', async ({
  page,
}) => {
  const errors = collectErrors(page);
  await openDemo(page);
  await page.getByLabel('Drawings').check();
  const probes = await placeDrawings(page);
  for (const { id, x, y } of probes) {
    expect(await drawnAt(page, x, y), id).toBe(true);
    expect(
      await page.evaluate(({ px, py }) => window.__kit?.drawingAt(px, py), {
        px: x,
        py: y,
      }),
      id,
    ).toBe(id);
  }
  expect(errors).toEqual([]);
});

test('draws nothing and finds nothing while the feature is off', async ({
  page,
}) => {
  await openDemo(page);
  const probes = await placeDrawings(page);
  for (const { id, x, y } of probes) {
    expect(await drawnAt(page, x, y), id).toBe(false);
    expect(
      await page.evaluate(({ px, py }) => window.__kit?.drawingAt(px, py), {
        px: x,
        py: y,
      }),
      id,
    ).toBeNull();
  }
});
