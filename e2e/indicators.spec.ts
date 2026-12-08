import { expect, test, type Locator, type Page } from '@playwright/test';
import { nextFrames, openDemo } from './chart';

/** Turns a feature and items of the playground on by their checkboxes. */
async function check(page: Page, ...names: string[]): Promise<void> {
  for (const name of names)
    await page.getByRole('checkbox', { name, exact: true }).check();
}

/** The header sits in the lower pane, at its left edge. */
async function expectInLowerPane(page: Page, head: Locator): Promise<void> {
  const chart = await page.locator('.demo__chart').boundingBox();
  const box = await head.boundingBox();
  if (!chart || !box) throw new Error('no layout');
  expect(box.x - chart.x).toBeLessThan(20);
  expect(box.y - chart.y).toBeGreaterThan(chart.height / 2);
}

/** How many panes the chart has, the price pane included. */
const paneCount = (page: Page) =>
  page.evaluate(() => window.__kit?.extensions.chart.panes().length);

const legend = (page: Page) => page.locator('.trade-chart-legend');

test('a pane indicator gets a pane and a header, and the eye takes both away', async ({
  page,
}) => {
  await openDemo(page);
  await check(page, 'Indicators', 'Oscillator');
  await expect.poll(() => paneCount(page)).toBe(2);
  const head = page.getByTestId('pane-name');
  await expect(head).toHaveAccessibleName('Oscillator 14');
  await expectInLowerPane(page, head);

  await legend(page)
    .getByRole('button', { name: 'Hide: Oscillator 14', exact: true })
    .click();
  await expect.poll(() => paneCount(page)).toBe(1);
  await expect(head).toHaveCount(0);
  // The hidden indicator stays listed: its row is the way back.
  const eye = legend(page).getByRole('button', {
    name: 'Show: Oscillator 14',
    exact: true,
  });
  await expect(eye).toHaveAttribute('aria-pressed', 'true');
  await expect(
    legend(page).locator('.trade-chart-legend__indicator-name[data-hidden]'),
  ).toHaveText('Oscillator 14');
  await eye.click();
  await expect.poll(() => paneCount(page)).toBe(2);
  await expect(head).toBeVisible();
});

test('the pane header shows its buttons while the pointer is over the pane', async ({
  page,
}) => {
  await openDemo(page);
  await check(page, 'Indicators', 'Oscillator');
  const head = page.locator('.chart__pane-head');
  const settings = head.getByRole('button', {
    name: 'Settings: Oscillator 14',
  });
  await expect(head).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(settings).toBeHidden();
  const box = await head.boundingBox();
  if (!box) throw new Error('no pane head');
  await page.mouse.move(box.x + 300, box.y + 40);
  await expect(settings).toBeVisible();
  await settings.click();
  await expect(page.locator('.indicators-status')).toContainText(
    'Edit: oscillator',
  );
});

test('the legend values follow the crosshair', async ({ page }) => {
  await openDemo(page);
  await check(page, 'Indicators', 'Moving line');
  const row = legend(page).locator('.trade-chart-legend__indicator', {
    has: page.getByRole('button', { name: 'Moving line 20', exact: true }),
  });
  const values = row.locator('.trade-chart-legend__values');
  await expect(values).toHaveText(/^\d+\.\d{2}$/);
  await page.mouse.move(0, 0);
  const latest = await values.textContent();
  const chart = await page.locator('.demo__chart').boundingBox();
  if (!chart) throw new Error('no chart');
  await page.mouse.move(
    chart.x + chart.width * 0.3,
    chart.y + chart.height / 2,
  );
  await expect(values).not.toHaveText(latest ?? '');
  await page.getByRole('checkbox', { name: 'Values in rows' }).uncheck();
  await expect(values).toHaveCount(0);
});

test('a double-click on the overlay line reports its id', async ({ page }) => {
  await openDemo(page);
  await check(page, 'Indicators', 'Moving line');
  await nextFrames(page);
  const point = await page.evaluate(() => {
    const kit = window.__kit;
    if (!kit) throw new Error('the core is not exposed');
    const { chart } = kit.extensions;
    const outputs = kit.indicatorOutputs()[0]?.outputs[0]?.points ?? [];
    const target = outputs[outputs.length - 30];
    const series = chart
      .panes()[0]
      ?.getSeries()
      .find((item) => {
        const options = item.options();
        return 'color' in options && options.color === '#f5a623';
      });
    if (!target || !series) return null;
    // Method parameters are bivariant, so a plain number stands in for the branded `Logical`.
    const scale: { logicalToCoordinate(logical: number): number | null } =
      chart.timeScale();
    const index = kit.extensions
      .candles()
      .findIndex((candle) => candle.time === target.time);
    const x = scale.logicalToCoordinate(index);
    const y = series.priceToCoordinate(target.value);
    const element = chart.chartElement().getBoundingClientRect();
    if (x === null || y === null) return null;
    return { x: element.left + x, y: element.top + y };
  });
  if (!point) throw new Error('no indicator line');
  await page.mouse.move(point.x, point.y);
  await page.mouse.dblclick(point.x, point.y);
  await expect(page.locator('.indicators-status')).toContainText(
    'Edit: moving-line',
  );
});

test('a compared line reports its change to the legend and the host', async ({
  page,
}) => {
  await openDemo(page);
  await check(page, 'Compare', 'Compared line');
  const row = page.getByTestId('compare-row');
  await expect(row).toContainText('Other');
  await expect(row.locator('.trade-chart-legend__change')).toHaveText(
    /^[+-]\d+\.\d{2}%$/,
  );
  await expect(page.locator('.indicators-status')).toContainText(
    /Compare change: -?\d+\.\d{2}%/,
  );
  await row.getByRole('button', { name: 'Hide: Other', exact: true }).click();
  await expect(row.locator('.trade-chart-legend__change')).toHaveCount(0);
  await row.getByRole('button', { name: 'Remove: Other', exact: true }).click();
  await expect(row).toHaveCount(0);
});

test('the volume row has three states and folds with the list', async ({
  page,
}) => {
  await openDemo(page);
  await check(page, 'Moving line');
  await page.getByLabel('Legend row of volume').selectOption('on');
  const eye = legend(page).getByRole('button', { name: 'Hide: Vol' });
  await eye.click();
  await expect(
    legend(page).getByRole('button', { name: 'Show: Vol' }),
  ).toHaveAttribute('aria-pressed', 'true');
  await legend(page).getByRole('button', { name: 'Collapse legend' }).click();
  await expect(
    legend(page).locator('.trade-chart-legend__indicator'),
  ).toHaveCount(0);
  await legend(page).getByRole('button', { name: 'Expand legend (2)' }).click();
  await legend(page).getByRole('button', { name: 'Remove: Vol' }).click();
  await expect(
    legend(page).locator('.trade-chart-legend__volume-name'),
  ).toHaveCount(0);
});

test('the pane header follows the indicators feature', async ({ page }) => {
  await openDemo(page);
  await check(page, 'Indicators', 'Oscillator');
  const head = page.getByTestId('pane-name');
  await expect(head).toBeVisible();
  const feature = page.getByRole('checkbox', {
    name: 'Indicators',
    exact: true,
  });
  await feature.uncheck();
  await expect.poll(() => paneCount(page)).toBe(1);
  await expect(head).toHaveCount(0);
  await feature.check();
  await expect.poll(() => paneCount(page)).toBe(2);
  await expectInLowerPane(page, head);
});
