import { expect, test } from '@playwright/test';
import { openDemo } from './chart';

declare global {
  interface Window {
    __firstCanvas?: Element | null;
  }
}

test('StrictMode leaves exactly one chart', async ({ page }) => {
  await openDemo(page);
  await expect(page.locator('.trade-chart .tv-lightweight-charts')).toHaveCount(
    1,
  );
});

test('theme and time zone changes keep the same canvas', async ({ page }) => {
  await openDemo(page);
  await page.evaluate(() => {
    window.__firstCanvas = document.querySelector('.trade-chart canvas');
  });
  await page.getByRole('button', { name: 'Dark' }).click();
  await page.getByLabel('Time zone').selectOption('Asia/Tokyo');
  await page.getByRole('button', { name: 'Light' }).click();
  const same = await page.evaluate(
    () =>
      window.__firstCanvas !== null &&
      document.querySelector('.trade-chart canvas') === window.__firstCanvas,
  );
  expect(same).toBe(true);
  await expect(page.locator('.tv-lightweight-charts')).toHaveCount(1);
});

test('unmount removes the chart, remount brings one back', async ({ page }) => {
  await openDemo(page);
  await page.getByRole('button', { name: 'Unmount' }).click();
  await expect(page.locator('.tv-lightweight-charts')).toHaveCount(0);
  await page.getByRole('button', { name: 'Mount' }).click();
  await expect(page.locator('.tv-lightweight-charts')).toHaveCount(1);
});

test('a layer is detached once on unmount', async ({ page }) => {
  await openDemo(page);
  const before = await page.evaluate(() => window.__layerDetached ?? 0);
  await page.getByRole('button', { name: 'Unmount' }).click();
  await expect(page.locator('.tv-lightweight-charts')).toHaveCount(0);
  const after = await page.evaluate(() => window.__layerDetached ?? 0);
  expect(after - before).toBe(1);
});

test('the legend shows the newest bar', async ({ page }) => {
  await openDemo(page);
  await expect(page.locator('.trade-chart-legend__ohlc')).toContainText('Vol');
  await expect(page.locator('.trade-chart-legend__instrument')).toHaveText(
    '· Synthetic',
  );
});
