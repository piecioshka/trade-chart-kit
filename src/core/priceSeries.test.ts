import { LineStyle } from 'lightweight-charts';
import { describe, expect, it } from 'vitest';
import { DEFAULT_DISPLAY, type ChartDisplay } from '../types';
import { candleLook, lastPriceLook, lineLook } from './priceSeries';

const COLORS = { up: '#00ff00', down: '#ff0000', line: '#0000ff' };

describe('lastPriceLook', () => {
  it('draws a 1 px dashed line by default', () => {
    expect(lastPriceLook(DEFAULT_DISPLAY, '#888888')).toMatchObject({
      priceLineWidth: 1,
      priceLineStyle: LineStyle.LargeDashed,
    });
  });

  it('takes the width and the dash of the display', () => {
    const display: ChartDisplay = {
      ...DEFAULT_DISPLAY,
      lastPriceLineWidth: 3,
      lastPriceLineDash: 'dotted',
    };
    expect(lastPriceLook(display, '#888888')).toMatchObject({
      priceLineWidth: 3,
      priceLineStyle: LineStyle.SparseDotted,
    });
  });
});

describe('lineLook', () => {
  it('draws line types 2 px solid by default', () => {
    expect(lineLook('line', DEFAULT_DISPLAY)).toEqual({
      lineWidth: 2,
      lineStyle: LineStyle.Solid,
    });
  });

  it('takes the width and the dash of the display on line types only', () => {
    const display: ChartDisplay = {
      ...DEFAULT_DISPLAY,
      lineChartWidth: 4,
      lineChartDash: 'dashed',
    };
    expect(lineLook('area', display)).toEqual({
      lineWidth: 4,
      lineStyle: LineStyle.LargeDashed,
    });
    expect(lineLook('bars', display)).toEqual({});
  });
});

describe('candleLook', () => {
  it('shows the candles while the price is visible', () => {
    expect(candleLook('candles', DEFAULT_DISPLAY, COLORS, true)).toMatchObject({
      upColor: COLORS.up,
      wickDownColor: COLORS.down,
    });
  });

  it('makes the candles see-through when the price is hidden', () => {
    const look = candleLook('candles', DEFAULT_DISPLAY, COLORS, false);
    expect(look).toMatchObject({
      upColor: 'transparent',
      downColor: 'transparent',
      borderUpColor: 'transparent',
      wickDownColor: 'transparent',
    });
  });
});
