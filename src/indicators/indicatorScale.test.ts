import { describe, expect, it } from 'vitest';
import { fitsPriceScale, indicatorScaleId } from './indicatorScale';

describe('indicatorScaleId', () => {
  it('an output with its own scale gets a scale id unique to the instance and output', () => {
    expect(indicatorScaleId('ind-1', { key: 'delta', ownScale: true })).toBe(
      'indicator:ind-1:delta',
    );
  });

  it('other outputs stay on the pane default scale', () => {
    expect(indicatorScaleId('ind-1', { key: 'total' })).toBeUndefined();
  });
});

describe('fitsPriceScale', () => {
  it('an indicator on the price scale of the main pane leaves the fit to the candles', () => {
    expect(fitsPriceScale(0, {})).toBe(false);
  });

  it('an indicator in a pane of its own or on a scale of its own is fitted', () => {
    expect(fitsPriceScale(1, {})).toBe(true);
    expect(fitsPriceScale(0, { ownScale: true })).toBe(true);
  });
});
