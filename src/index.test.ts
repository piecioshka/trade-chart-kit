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

  it('exports the price alerts plugin', () => {
    expect(typeof kit.UserPriceAlerts).toBe('function');
    expect(kit.DARK_ALERT_COLORS.main).toBe('#636976');
  });

  it('exports the drawing model and its helpers', () => {
    expect(Object.keys(kit)).toEqual(
      expect.arrayContaining([
        'KIND_SPECS',
        'DRAWING_KINDS',
        'POSITION_BARS',
        'PATTERN_MIN_BARS',
        'defaultStyle',
        'dragPoints',
        'timeToLogical',
        'copyBars',
        'positionStats',
        'measureStats',
        'snapPrice',
        'applyDash',
        'dashPattern',
      ]),
    );
    expect(kit.DRAWING_KINDS).toHaveLength(21);
  });

  it('exports formatSize', () => {
    expect(kit.formatSize(1500)).toBe('1.5K');
  });

  it('exports the margin and scale helpers', () => {
    expect(kit.MARGIN_UNIT_PX).toBe(6);
    expect(kit.OPENING_BAR_SPACING).toBe(1.5);
    expect(kit.WHEEL_HANDLE_SCALE.mouseWheel).toBe(false);
    expect(Object.isFrozen(kit.WHEEL_HANDLE_SCALE)).toBe(true);
    expect(kit.marginForBars(5, 1.5)).toBe((5 * 1.5) / 6);
  });

  it('exposes VERSION as a semver string', () => {
    expect(typeof kit.VERSION).toBe('string');
    expect(kit.VERSION).toMatch(/^\d+\.\d+\.\d+/);
  });
});
