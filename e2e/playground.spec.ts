import { expect, test, type Page } from '@playwright/test';
import { collectErrors, openDemo } from './chart';

const hasVolume = (page: Page) =>
  page.evaluate(
    () => (window.__kit?.extensions.volumeSeries() ?? null) !== null,
  );

test('a feature checkbox switches the feature on the chart', async ({
  page,
}) => {
  const errors = collectErrors(page);
  await openDemo(page);
  const volume = page.getByRole('checkbox', { name: 'Volume', exact: true });
  await expect(volume).toBeChecked();
  expect(await hasVolume(page)).toBe(true);
  await volume.uncheck();
  await expect.poll(() => hasVolume(page)).toBe(false);
  await volume.check();
  await expect.poll(() => hasVolume(page)).toBe(true);
  expect(errors).toEqual([]);
});

test('a display select and the chart type select reach the chart', async ({
  page,
}) => {
  await openDemo(page);
  await page.getByLabel('Price scale').selectOption('log');
  await expect
    .poll(() =>
      page.evaluate(
        () => window.__kit?.extensions.chart.priceScale('right').options().mode,
      ),
    )
    .toBe(1);
  await page.getByLabel('Chart type').selectOption('line');
  await expect
    .poll(() =>
      page.evaluate(() => window.__kit?.extensions.priceSeries().seriesType()),
    )
    .toBe('Line');
});

test('the theme toggle persists after a reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await openDemo(page);
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Toggle color theme' }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(
    page.getByRole('button', { name: 'Toggle color theme' }),
  ).toHaveAttribute('aria-pressed', 'true');
});

/** Elements in the options panel that scroll sideways. */
const sidewaysOverflow = (page: Page) =>
  page.evaluate(() => {
    const panel = document.querySelector('.panel');
    if (!panel) return ['no panel'];
    return [panel, ...panel.querySelectorAll('*')]
      .filter((element) => {
        const { overflowX } = getComputedStyle(element);
        const scrolls = overflowX === 'auto' || overflowX === 'scroll';
        return scrolls && element.scrollWidth > element.clientWidth;
      })
      .map((element) => element.className);
  });

for (const width of [400, 1440]) {
  test(`the options panel never scrolls sideways at ${width} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await openDemo(page);
    expect(await sidewaysOverflow(page)).toEqual([]);
    const extra = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(extra).toBeLessThanOrEqual(0);
  });
}

test('? opens the cheat sheet and Esc closes it', async ({ page }) => {
  await openDemo(page);
  const dialog = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
  await expect(dialog).toBeHidden();
  await page.locator('body').press('?');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('Cmd/Ctrl + wheel');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  const opener = page.getByRole('button', { name: 'Keyboard shortcuts' });
  await opener.click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('the snapshot and CSV buttons download files', async ({ page }) => {
  await openDemo(page);
  const [image] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download PNG' }).click(),
  ]);
  expect(image.suggestedFilename()).toMatch(
    /^trade-chart-kit-\d{4}-\d{2}-\d{2}\.png$/,
  );
  const [csv] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export CSV' }).click(),
  ]);
  expect(csv.suggestedFilename()).toMatch(/\.csv$/);
});
