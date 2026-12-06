import { expect, test } from '@playwright/test';

test('demo page renders its heading', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'trade-chart-kit playground',
  );
});
