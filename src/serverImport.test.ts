// @vitest-environment node
import { expect, it } from 'vitest';

it('imports the built bundle on a server without a DOM', async () => {
  expect(typeof window).toBe('undefined');
  const kit = await import('../dist/index.js');
  expect(kit.TradeChart).toBeDefined();
  expect(kit.TradeChartCore).toBeDefined();
  expect(kit.ChartLegend).toBeDefined();
  expect(kit.CHART_PALETTES).toBeDefined();
});
