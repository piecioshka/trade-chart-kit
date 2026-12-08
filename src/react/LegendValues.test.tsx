// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { DEFAULT_TEXTS } from '../types';
import { LegendValues } from './ChartLegend';

afterEach(cleanup);

const CANDLE = {
  time: 1,
  open: 80,
  high: 81,
  low: 79.5,
  close: 80.5,
  volume: 1200,
};

const flat = (element: Element | null) =>
  (element?.textContent ?? '').replace(/\s+/g, '');

const values = (props: Partial<Parameters<typeof LegendValues>[0]> = {}) =>
  render(
    <LegendValues
      candle={CANDLE}
      precision={2}
      texts={DEFAULT_TEXTS.legend}
      {...props}
    />,
  ).container;

describe('LegendValues', () => {
  it('renders the OHLC row like the reference legend', () => {
    const row = values().querySelector('.trade-chart-legend__ohlc');
    expect(flat(row)).toBe('O80.00H81.00L79.50C80.50+0.63%Vol1.20K');
    expect(row?.getAttribute('data-direction')).toBe('up');
  });

  it('renders nothing without a candle, not even placeholders', () => {
    expect(values({ candle: null }).innerHTML).toBe('');
  });

  it('hides each part the parts turn off', () => {
    expect(flat(values({ parts: { ohlc: false } }))).toBe('+0.63%Vol1.20K');
    expect(flat(values({ parts: { change: false } }))).toBe(
      'O80.00H81.00L79.50C80.50Vol1.20K',
    );
    expect(flat(values({ parts: { volume: false } }))).toBe(
      'O80.00H81.00L79.50C80.50+0.63%',
    );
  });

  it('renders nothing with every part off', () => {
    const container = values({
      parts: { ohlc: false, change: false, volume: false },
    });
    expect(container.innerHTML).toBe('');
  });

  it('marks a falling bar as down', () => {
    const row = values({
      candle: { ...CANDLE, close: 79 },
    }).querySelector('.trade-chart-legend__ohlc');
    expect(row?.getAttribute('data-direction')).toBe('down');
  });
});
