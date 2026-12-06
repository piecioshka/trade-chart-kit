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

it('exports the helpers a host app uses', async () => {
  const kit = await import('../dist/index.js');
  const names = [
    'barEnd',
    'barStart',
    'barsAfter',
    'hidesWeekends',
    'timeAfter',
    'toTime',
    'timeTicks',
    'ticksKey',
    'isWeekend',
    'withoutWeekends',
    'FIGURE_SPACE',
    'HIGH_LOW_RANGES',
    'CHART_TYPES',
    'CHART_TYPE_GROUPS',
    'isChartType',
    'logicalToX',
    'createCrosshairBus',
    'hasSessionBreaks',
    'UserPriceAlerts',
    'LIGHT_ALERT_COLORS',
    'DARK_ALERT_COLORS',
  ];
  for (const name of names) {
    expect(kit, name).toHaveProperty(name);
  }
  expect(kit.HIGH_LOW_RANGES).toEqual(['visible', 'all']);
});
