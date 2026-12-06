// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { DEFAULT_TEXTS } from '../types';
import { ChartLegend, type ChartLegendProps } from './ChartLegend';

afterEach(cleanup);

const BASE: ChartLegendProps = {
  info: { candle: null, time: null },
  last: null,
  previousClose: null,
  precision: 2,
  texts: DEFAULT_TEXTS.legend,
  collapsed: false,
  onToggle: () => undefined,
};

const flat = (element: Element | null) =>
  (element?.textContent ?? '').replace(/\s+/g, '');

describe('ChartLegend', () => {
  it('shows OHLC, change against the previous close and volume', () => {
    const candle = {
      time: 1,
      open: 80,
      high: 81,
      low: 79.5,
      close: 80.5,
      volume: 1200,
    };
    const { container } = render(
      <ChartLegend {...BASE} info={{ candle, time: 1 }} previousClose={80} />,
    );
    expect(flat(container.querySelector('.legend__ohlc'))).toBe(
      'O80.00H81.00L79.50C80.50+0.50(+0.63%)Vol1.20K',
    );
  });

  it('renders placeholders without a bar', () => {
    const { container } = render(<ChartLegend {...BASE} />);
    expect(flat(container.querySelector('.legend__ohlc'))).toBe(
      'O-H-L-C--Vol-',
    );
  });

  it('falls back to the newest bar and hides values when collapsed', () => {
    const last = { time: 1, open: 1, high: 2, low: 1, close: 2, volume: 5 };
    const { container, rerender } = render(
      <ChartLegend {...BASE} last={last} />,
    );
    expect(container.querySelector('.legend__ohlc')?.textContent).toContain(
      '2.00',
    );
    rerender(<ChartLegend {...BASE} last={last} collapsed />);
    expect(container.querySelector('.legend__ohlc')).toBeNull();
  });
});
