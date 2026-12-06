import { describe, expect, it } from 'vitest';
import * as kit from './index';

describe('trade-chart-kit', () => {
  it('exports VERSION', () => {
    expect(Object.keys(kit)).toContain('VERSION');
  });

  it('exports the legend values and the core', () => {
    expect(Object.keys(kit)).toEqual(
      expect.arrayContaining(['LegendValues', 'ChartLegend', 'TradeChartCore']),
    );
  });

  it('exposes VERSION as a semver string', () => {
    expect(typeof kit.VERSION).toBe('string');
    expect(kit.VERSION).toMatch(/^\d+\.\d+\.\d+/);
  });
});
