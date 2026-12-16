import { expect, test } from '@playwright/test';
import { openDemo } from './chart';

test('demo page renders its heading', async ({ page }) => {
  await openDemo(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'trade-chart-kit playground',
  );
});
