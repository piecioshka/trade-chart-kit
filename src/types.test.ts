import { describe, expect, it } from 'vitest';
import { DEFAULT_FEATURES } from './core/types';
import { DEFAULT_DISPLAY, DEFAULT_TEXTS } from './types';

describe('defaults', () => {
  it('has English texts with 7 weekdays and 12 months', () => {
    expect(DEFAULT_TEXTS.weekdays).toHaveLength(7);
    expect(DEFAULT_TEXTS.months).toHaveLength(12);
    expect(DEFAULT_TEXTS.high).toBe('High');
  });

  it('shows the grid and the crosshair by default', () => {
    expect(DEFAULT_DISPLAY.gridHorizontal).toBe(true);
    expect(DEFAULT_DISPLAY.crosshairDash).toBe('dashed');
  });

  it('turns every feature on by default except the watermark', () => {
    expect(DEFAULT_FEATURES).toMatchObject({
      volume: true,
      wheelZoom: true,
      highLow: true,
      barCountdown: true,
      roundPrices: true,
      watermark: null,
    });
  });
});

describe('alert defaults', () => {
  it('shows dashed one pixel alert lines and keeps alerts off', () => {
    expect(DEFAULT_DISPLAY).toMatchObject({
      alertLines: true,
      alertLineWidth: 1,
      alertLineDash: 'dashed',
      alertInput: true,
    });
    expect(DEFAULT_FEATURES.priceAlerts).toBe(false);
    expect(DEFAULT_FEATURES.drawings).toBe(false);
  });

  it('keeps indicators off', () => {
    expect(DEFAULT_FEATURES.indicators).toBe(false);
  });
});
