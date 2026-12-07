import { expect, test, type Page } from '@playwright/test';
import { nextFrames, openDemo } from './chart';

const spacing = (page: Page) =>
  page.evaluate(
    () => window.__kit?.extensions.chart.timeScale().options().barSpacing,
  );

test('the footprint type widens the bars and the other types bring them back', async ({
  page,
}) => {
  await openDemo(page);
  const before = await spacing(page);
  // The feature is off by default: the type shows plain candles at the usual spacing.
  await page.getByLabel('Chart type').selectOption('footprint');
  await nextFrames(page);
  expect(await spacing(page)).toBe(before);

  await page.getByRole('checkbox', { name: 'Footprint', exact: true }).check();
  await expect.poll(() => spacing(page)).toBe(90);
  await page.getByLabel('Chart type').selectOption('candles');
  await expect.poll(() => spacing(page)).toBe(before);
});
