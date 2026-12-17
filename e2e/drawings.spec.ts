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

declare global {
  interface Window {
    /** The chart container held across an unmount. */
    __measureHost?: HTMLElement;
  }
}

/** The main pane in client coordinates. */
interface Plot {
  left: number;
  top: number;
  width: number;
  height: number;
}

async function plotArea(page: Page): Promise<Plot> {
  await nextFrames(page);
  return page.evaluate(() => {
    const kit = window.__kit;
    if (!kit) throw new Error('the core is not exposed');
    const { chart } = kit.extensions;
    const box = chart.chartElement().getBoundingClientRect();
    return {
      left: box.left + chart.priceScale('left').width(),
      top: box.top,
      width: chart.timeScale().width(),
      height: chart.panes()[0]?.getHeight() ?? 0,
    };
  });
}

const drawingsStatus = (page: Page) => page.locator('.drawings-status');
const alertsStatus = (page: Page) => page.locator('.alerts-status');

async function openDrawings(page: Page, alerts = false): Promise<Plot> {
  await openDemo(page);
  await page.getByLabel('Drawings').check();
  if (alerts) await page.getByLabel('Price alerts').check();
  return plotArea(page);
}

const chooseTool = (page: Page, tool: string) =>
  page.getByLabel('Tool').selectOption(tool);

/** The drawing id at client coordinates, through the core's hit test. */
async function drawingAtClient(
  page: Page,
  plot: Plot,
  x: number,
  y: number,
): Promise<string | null | undefined> {
  await nextFrames(page);
  return page.evaluate(({ px, py }) => window.__kit?.drawingAt(px, py), {
    px: x - plot.left,
    py: y - plot.top,
  });
}

async function placeTrend(page: Page, plot: Plot): Promise<void> {
  await chooseTool(page, 'trend');
  await page.mouse.click(plot.left + 200, plot.top + 100);
  await page.mouse.click(plot.left + 400, plot.top + 160);
  await expect(drawingsStatus(page)).toContainText('Drawings: 1');
}

test('two clicks with the trend tool place a trend line', async ({ page }) => {
  const errors = collectErrors(page);
  const plot = await openDrawings(page);
  await placeTrend(page, plot);
  const kinds = await page.evaluate(() =>
    window.__drawings?.map(({ kind, points }) => [kind, points.length]),
  );
  expect(kinds).toEqual([['trend', 2]]);
  // Hit testing is for the cursor: a drawing tool's click places a point instead.
  await chooseTool(page, 'cursor');
  expect(
    await drawingAtClient(page, plot, plot.left + 300, plot.top + 130),
  ).toBe('drawing-1');
  expect(errors).toEqual([]);
});

test('Enter ends a path', async ({ page }) => {
  const plot = await openDrawings(page);
  await chooseTool(page, 'path');
  await page.mouse.click(plot.left + 150, plot.top + 100);
  await page.mouse.click(plot.left + 250, plot.top + 180);
  await page.mouse.click(plot.left + 350, plot.top + 120);
  await expect(drawingsStatus(page)).toContainText('Drawings: 0');
  await page.keyboard.press('Enter');
  await expect(drawingsStatus(page)).toContainText('Drawings: 1');
  const kinds = await page.evaluate(() =>
    window.__drawings?.map(({ kind, points }) => [kind, points.length]),
  );
  expect(kinds).toEqual([['path', 3]]);
});

test('one click with the long tool places a long position', async ({
  page,
}) => {
  const plot = await openDrawings(page);
  await chooseTool(page, 'long');
  await page.mouse.click(plot.left + 300, plot.top + plot.height / 2);
  await expect(drawingsStatus(page)).toContainText('Drawings: 1');
  const kinds = await page.evaluate(() =>
    window.__drawings?.map(({ kind }) => kind),
  );
  expect(kinds).toEqual(['long']);
});

test('a selected drawing keeps a dragged handle where it was dropped', async ({
  page,
}) => {
  const plot = await openDrawings(page);
  await placeTrend(page, plot);
  await chooseTool(page, 'cursor');
  await page.mouse.click(plot.left + 300, plot.top + 130);
  await expect(drawingsStatus(page)).toContainText('Selected: drawing-1');
  const moves = await page.evaluate(() => window.__drawingMoves ?? 0);
  await page.mouse.move(plot.left + 200, plot.top + 100);
  await page.mouse.down();
  await page.mouse.move(plot.left + 240, plot.top + 220, { steps: 8 });
  await page.mouse.up();
  await expect
    .poll(() => page.evaluate(() => window.__drawingMoves ?? 0))
    .toBe(moves + 1);
  const { price, expected } = await page.evaluate(() => {
    const kit = window.__kit;
    return {
      price: window.__drawings?.[0]?.points[0]?.price ?? Number.NaN,
      expected:
        kit?.extensions.priceSeries().coordinateToPrice(220) ?? Number.NaN,
    };
  });
  expect(Math.abs(price - expected)).toBeLessThan(Math.abs(expected) * 0.01);
  expect(
    await drawingAtClient(page, plot, plot.left + 240, plot.top + 220),
  ).toBe('drawing-1');
  await expect(drawingsStatus(page)).toContainText('Selected: drawing-1');
});

/** Whether the chart image has the circle in the color of the line around a point of the main pane. */
async function circleAt(page: Page, x: number, y: number): Promise<boolean> {
  await nextFrames(page);
  return page.evaluate(
    ({ px, py }) => {
      const kit = window.__kit;
      if (!kit) throw new Error('the core is not exposed');
      const canvas = kit.screenshot();
      const { chart } = kit.extensions;
      const ratio = canvas.width / chart.chartElement().clientWidth;
      const left = chart.priceScale('left').width();
      const context = canvas.getContext('2d');
      if (!context) return false;
      // The top of the circle, off a line that runs nearly level through its middle.
      const { data } = context.getImageData(
        Math.round((left + px - 1) * ratio),
        Math.round((py - 5) * ratio),
        Math.ceil(3 * ratio),
        Math.ceil(3 * ratio),
      );
      for (let index = 0; index < data.length; index += 4) {
        const [red = 0, green = 0, blue = 0] = data.slice(index, index + 3);
        // Magenta, also where the thin edge of the circle blends with the background.
        if (red - green > 100 && blue - green > 100) return true;
      }
      return false;
    },
    { px: x, py: y },
  );
}

const trendPrices = (page: Page) =>
  page.evaluate(
    () => window.__drawings?.[0]?.points.map((point) => point.price) ?? [],
  );

test('a selected or hovered trend line shows a circle in its middle', async ({
  page,
}) => {
  const plot = await openDrawings(page);
  await placeTrend(page, plot);
  // A color that no candle has.
  await page.evaluate((color) => {
    const list = window.__drawings ?? [];
    window.__kit?.setDrawings(
      list.map((item) => ({ ...item, style: { ...item.style, color } })),
    );
  }, COLOR);
  await chooseTool(page, 'cursor');
  await page.evaluate(() => window.__kit?.setSelectedDrawing(null));
  await page.mouse.move(plot.left + 300, plot.top + 300);
  expect(await circleAt(page, 300, 130)).toBe(false);
  // Over the line, away from its middle.
  await page.mouse.move(plot.left + 250, plot.top + 115);
  await expect.poll(() => circleAt(page, 300, 130)).toBe(true);
  await page.mouse.move(plot.left + 300, plot.top + 300);
  await expect.poll(() => circleAt(page, 300, 130)).toBe(false);
  await page.mouse.click(plot.left + 300, plot.top + 130);
  await expect(drawingsStatus(page)).toContainText('Selected: drawing-1');
  expect(await circleAt(page, 300, 130)).toBe(true);
});

test('the ends of a trend line have an arrow cursor, the line a hand', async ({
  page,
}) => {
  const plot = await openDrawings(page);
  await placeTrend(page, plot);
  await chooseTool(page, 'cursor');
  const cursorAt = async (x: number, y: number) => {
    await page.mouse.move(plot.left + x, plot.top + y, { steps: 3 });
    await nextFrames(page);
    return page.evaluate(
      ({ left, top }) => {
        const element = document.elementFromPoint(left, top);
        return element ? getComputedStyle(element).cursor : '';
      },
      { left: plot.left + x, top: plot.top + y },
    );
  };
  expect(await cursorAt(200, 100)).toBe('default');
  expect(await cursorAt(300, 130)).toBe('pointer');
  expect(await cursorAt(400, 160)).toBe('default');
  // The arrow stays while an end is dragged.
  await page.mouse.down();
  expect(await cursorAt(420, 200)).toBe('default');
  await page.mouse.up();
});

test('dragging the middle of a trend line moves the whole line', async ({
  page,
}) => {
  const plot = await openDrawings(page);
  await placeTrend(page, plot);
  await chooseTool(page, 'cursor');
  const [from = 0, to = 0] = await trendPrices(page);
  await page.mouse.move(plot.left + 300, plot.top + 130);
  await page.mouse.down();
  await page.mouse.move(plot.left + 300, plot.top + 180, { steps: 5 });
  await page.mouse.up();
  await expect.poll(async () => (await trendPrices(page))[0]).not.toBe(from);
  const [movedFrom = 0, movedTo = 0] = await trendPrices(page);
  expect(movedTo - movedFrom).toBeCloseTo(to - from, 4);
});

test('a double-click on a drawing reports an edit and keeps the view', async ({
  page,
}) => {
  const plot = await openDrawings(page);
  await placeTrend(page, plot);
  await chooseTool(page, 'cursor');
  await page.evaluate(() => {
    const scale = window.__kit?.extensions.chart.timeScale();
    const range = scale?.getVisibleLogicalRange();
    if (scale && range)
      scale.setVisibleLogicalRange({ from: range.from + 20, to: range.to });
  });
  const range = async () => {
    await nextFrames(page);
    return page.evaluate(() => {
      const value = window.__kit?.extensions.chart
        .timeScale()
        .getVisibleLogicalRange();
      return value ? [value.from, value.to] : null;
    });
  };
  // The zoom moved the line: find it again through the hit test.
  const before = await range();
  const x = plot.left + 300;
  let y = plot.top;
  while (
    y < plot.top + plot.height &&
    (await drawingAtClient(page, plot, x, y)) !== 'drawing-1'
  )
    y += 4;
  await page.mouse.dblclick(x, y);
  await expect(drawingsStatus(page)).toContainText('Editing drawing-1');
  expect(await range()).toEqual(before);
});

/** Adds an alert with the alert tool in the middle of the pane; returns its line's y. */
async function addAlertWithTool(page: Page, plot: Plot): Promise<number> {
  const y = plot.top + plot.height / 2;
  await chooseTool(page, 'alert');
  await page.mouse.click(plot.left + 300, y);
  await expect(alertsStatus(page)).toContainText('Alerts: 1');
  await expect(drawingsStatus(page)).toContainText('Drawings: 0');
  return y;
}

const alertPrice = (page: Page) =>
  page.locator('.alerts-status__price').first().innerText();

test('the alert tool adds an alert', async ({ page }) => {
  const plot = await openDrawings(page, true);
  await addAlertWithTool(page, plot);
});

test('a Shift measure fixed on an alert line leaves the alert', async ({
  page,
}) => {
  const plot = await openDrawings(page, true);
  const y = await addAlertWithTool(page, plot);
  const price = await alertPrice(page);
  await chooseTool(page, 'cursor');
  const host = page.locator('.trade-chart');
  await page.keyboard.down('Shift');
  await page.mouse.click(plot.left + 150, y - 80);
  await page.keyboard.up('Shift');
  await expect(host).toHaveAttribute('data-measure', 'following');
  await page.mouse.move(plot.left + 350, y, { steps: 5 });
  await page.mouse.click(plot.left + 350, y);
  await expect(host).toHaveAttribute('data-measure', 'fixed');
  await expect(alertsStatus(page)).toContainText('Alerts: 1');
  expect(await alertPrice(page)).toBe(price);
  await expect(alertsStatus(page)).not.toContainText('Editing alert');
});

test('a trend tool click on an alert line places a point', async ({ page }) => {
  const plot = await openDrawings(page, true);
  const y = await addAlertWithTool(page, plot);
  const price = await alertPrice(page);
  await chooseTool(page, 'trend');
  await page.mouse.click(plot.left + 200, y);
  await page.mouse.click(plot.left + 400, y - 60);
  await expect(drawingsStatus(page)).toContainText('Drawings: 1');
  await expect(alertsStatus(page)).toContainText('Alerts: 1');
  expect(await alertPrice(page)).toBe(price);
});

test('unmounting during a measure leaves no measure on the container', async ({
  page,
}) => {
  const plot = await openDrawings(page);
  const host = page.locator('.trade-chart');
  await page.keyboard.down('Shift');
  await page.mouse.click(plot.left + 200, plot.top + 100);
  await page.keyboard.up('Shift');
  await page.mouse.move(plot.left + 300, plot.top + 160, { steps: 5 });
  await expect(host).toHaveAttribute('data-measure', 'following');
  await page.evaluate(() => {
    window.__measureHost = window.__kit?.extensions.container;
  });
  await page.getByRole('button', { name: 'Unmount' }).click();
  await expect(page.locator('.tv-lightweight-charts')).toHaveCount(0);
  const measure = await page.evaluate(() => ({
    held: window.__measureHost !== undefined,
    value: window.__measureHost?.getAttribute('data-measure') ?? null,
  }));
  expect(measure).toEqual({ held: true, value: null });
});
