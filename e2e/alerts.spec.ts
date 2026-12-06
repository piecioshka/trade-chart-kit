import { expect, test, type Page } from '@playwright/test';
import {
  averageWidthPerCharacter,
  centreLabelInlinePadding,
  removeButtonWidth,
} from '../src/alerts/plugin/constants';
import { nextFrames, openDemo } from './chart';

interface Plot {
  left: number;
  right: number;
  top: number;
  height: number;
}

/** The plot area of the main pane in client coordinates. */
async function plotArea(page: Page): Promise<Plot> {
  await nextFrames(page);
  return page.evaluate(() => {
    const kit = window.__kit;
    if (!kit) throw new Error('the core is not exposed');
    const { chart } = kit.extensions;
    const box = chart.chartElement().getBoundingClientRect();
    const left = box.left + chart.priceScale('left').width();
    return {
      left,
      right: left + chart.timeScale().width(),
      top: box.top,
      height: chart.panes()[0]?.getHeight() ?? 0,
    };
  });
}

const status = (page: Page) => page.locator('.alerts-status');

async function alertPrice(page: Page): Promise<number> {
  const text = await page.locator('.alerts-status__price').first().innerText();
  return Number(text);
}

/** Turns the feature on and adds one alert through the "+" by the price scale. */
async function addAlert(page: Page): Promise<{ plot: Plot; y: number }> {
  await openDemo(page);
  await page.getByLabel('Price alerts').check();
  const plot = await plotArea(page);
  const y = plot.top + plot.height / 2;
  await page.mouse.move(plot.left + 100, y);
  await page.mouse.move(plot.right - 10, y, { steps: 5 });
  await nextFrames(page);
  await page.mouse.click(plot.right - 10, y);
  await expect(status(page)).toContainText('Alerts: 1');
  return { plot, y };
}

test('the plus by the price scale adds an alert', async ({ page }) => {
  await addAlert(page);
});

test('dragging an alert line changes its price', async ({ page }) => {
  const { plot, y } = await addAlert(page);
  const before = await alertPrice(page);
  const x = plot.left + 100;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 40, { steps: 8 });
  await page.mouse.up();
  await expect.poll(() => alertPrice(page)).not.toBe(before);
  await expect(status(page)).toContainText('Alerts: 1');
});

test('the x of the hover label removes the alert', async ({ page }) => {
  const { plot, y } = await addAlert(page);
  const price = await alertPrice(page);
  const characters = `Alert ${price.toFixed(2)}`.length;
  const labelWidth =
    centreLabelInlinePadding * 2 +
    removeButtonWidth +
    characters * averageWidthPerCharacter;
  const width = plot.right - plot.left;
  const buttonX = plot.left + (width + labelWidth - removeButtonWidth) / 2;
  await page.mouse.move(plot.left + 100, y);
  await page.mouse.move(buttonX, y, { steps: 5 });
  await nextFrames(page);
  await page.mouse.click(buttonX, y);
  await expect(status(page)).toContainText('Alerts: 0');
});

test('a double-click on a line reports an edit', async ({ page }) => {
  const { plot, y } = await addAlert(page);
  await page.mouse.dblclick(plot.left + 100, y);
  await expect(status(page)).toContainText('Editing alert');
});

/** Counts the presses and clicks that reach a host handler registered after the alerts. */
async function watchHostPointer(page: Page): Promise<void> {
  await page.evaluate(() => {
    const kit = window.__kit;
    if (!kit) throw new Error('the core is not exposed');
    const count = (key: 'hostDowns' | 'hostClicks') => {
      const { dataset } = document.body;
      dataset[key] = String(Number(dataset[key] ?? 0) + 1);
    };
    kit.extensions.onPointer('down', () => count('hostDowns'));
    kit.extensions.onPointer('click', () => count('hostClicks'));
  });
}

test('with alert input off a drag on a line reaches the host and moves nothing', async ({
  page,
}) => {
  const { plot, y } = await addAlert(page);
  const before = await alertPrice(page);
  await page.getByLabel('Alert input').uncheck();
  await watchHostPointer(page);
  const x = plot.left + 100;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 40, { steps: 8 });
  await page.mouse.up();
  await page.mouse.click(x, y);
  const body = page.locator('body');
  await expect(body).toHaveAttribute('data-host-downs', '2');
  await expect(body).toHaveAttribute('data-host-clicks', '2');
  expect(await alertPrice(page)).toBe(before);
});

test('an alert off the main pane cannot be dragged from an indicator pane', async ({
  page,
}) => {
  const { plot } = await addAlert(page);
  const before = await alertPrice(page);
  await page.evaluate(() => window.__kit?.extensions.addPane(1));
  await nextFrames(page);
  // The alert moved to a price the main pane does not show: its line would sit in the
  // middle of the new pane.
  const lineY = await page.evaluate(() => {
    const kit = window.__kit;
    if (!kit) throw new Error('the core is not exposed');
    const [main, indicator] = kit.extensions.chart.panes();
    if (!main || !indicator) throw new Error('two panes expected');
    const y = main.getHeight() + 1 + indicator.getHeight() / 2;
    const price = kit.extensions.priceSeries().coordinateToPrice(y);
    if (price === null) throw new Error('no price at the indicator pane');
    kit.setAlerts([{ id: 'alert-1', price }]);
    return y;
  });
  await nextFrames(page);
  await watchHostPointer(page);
  const x = plot.left + 100;
  const y = plot.top + lineY;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 20, { steps: 8 });
  await page.mouse.up();
  await expect(page.locator('body')).toHaveAttribute('data-host-downs', '1');
  expect(await alertPrice(page)).toBe(before);
});
