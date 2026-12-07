// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ChartIndicator } from '../indicators/types';
import { DEFAULT_TEXTS } from '../types';
import { ChartLegend, type ChartLegendProps } from './ChartLegend';
import { TradeChart } from './TradeChart';

// The core needs a real canvas; the legend wiring is what these tests look at.
vi.mock('./useTradeChart', () => ({
  useTradeChartState: () => ({
    info: { candle: null, time: null, indicatorValues: {} },
    core: null,
    compareChanges: {},
  }),
}));

afterEach(cleanup);

const BASE: ChartLegendProps = {
  info: { candle: null, time: null, indicatorValues: {} },
  last: null,
  precision: 2,
  texts: DEFAULT_TEXTS.legend,
  collapsed: false,
  onToggle: () => undefined,
};

const flat = (element: Element | null) =>
  (element?.textContent ?? '').replace(/\s+/g, '');

describe('ChartLegend', () => {
  it('shows OHLC, the change of the bar (close against open) and volume', () => {
    const candle = {
      time: 1,
      open: 80,
      high: 81,
      low: 79.5,
      close: 80.5,
      volume: 1200,
    };
    const { container } = render(
      <ChartLegend {...BASE} info={{ candle, time: 1, indicatorValues: {} }} />,
    );
    expect(flat(container.querySelector('.legend__ohlc'))).toBe(
      'O80.00H81.00L79.50C80.50+0.63%Vol1.20K',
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

  it('prefixes the instrument like the reference legend', () => {
    const { container } = render(
      <ChartLegend {...BASE} title="BRN" instrument="Brent crude oil" />,
    );
    expect(container.querySelector('.legend__instrument')?.textContent).toBe(
      '· Brent crude oil',
    );
  });

  it('takes the button label from the texts and toggles', () => {
    const texts = {
      ...DEFAULT_TEXTS.legend,
      collapse: 'Zwin',
      expand: 'Rozwin',
    };
    const onToggle = vi.fn();
    const { getByRole, rerender } = render(
      <ChartLegend {...BASE} texts={texts} onToggle={onToggle} />,
    );
    const button = getByRole('button');
    expect(button.getAttribute('aria-label')).toBe('Zwin');
    expect(button.getAttribute('title')).toBe('Zwin');
    fireEvent.click(button);
    expect(onToggle).toHaveBeenCalledTimes(1);
    rerender(<ChartLegend {...BASE} texts={texts} collapsed />);
    expect(getByRole('button').getAttribute('aria-label')).toBe('Rozwin');
  });
});

describe('TradeChart legend prop', () => {
  const props = { candles: [], timeframe: 60, precision: 2 };

  it('renders the legend by default', () => {
    const { container } = render(<TradeChart {...props} />);
    expect(container.querySelector('.legend')).not.toBeNull();
  });

  it('renders no legend for legend={false}', () => {
    const { container } = render(<TradeChart {...props} legend={false} />);
    expect(container.querySelector('.legend')).toBeNull();
  });
});

describe('TradeChart legend rows', () => {
  const props = { candles: [], timeframe: 60, precision: 2 };
  const indicator = (id: string, hidden = false): ChartIndicator => ({
    id,
    placement: 'pane',
    name: id,
    fullName: `${id} 14`,
    hidden,
    compute: () => [],
  });

  it('lists the volume, every indicator (hidden too) and the compared lines', () => {
    const onIndicatorToggle = vi.fn();
    const onCompareRemove = vi.fn();
    const { container, getByRole } = render(
      <TradeChart
        {...props}
        indicators={[indicator('a'), indicator('b', true)]}
        compare={[{ key: 'x', candles: [], color: '#f00', name: 'X' }]}
        legend={{ volume: 'hidden' }}
        onVolumeEdit={() => undefined}
        onIndicatorToggle={onIndicatorToggle}
        onCompareRemove={onCompareRemove}
      />,
    );
    expect(container.querySelectorAll('.legend__indicator')).toHaveLength(4);
    expect(
      container.querySelector('.legend__volume-name[data-hidden]'),
    ).not.toBeNull();
    fireEvent.click(getByRole('button', { name: 'Show: b 14' }));
    expect(onIndicatorToggle).toHaveBeenCalledWith('b');
    fireEvent.click(getByRole('button', { name: 'Remove: X' }));
    expect(onCompareRemove).toHaveBeenCalledWith('x');
  });

  it('folds the indicator list but keeps the compared lines, and counts the rows', () => {
    const onLegendCollapse = vi.fn();
    const { container, getByRole } = render(
      <TradeChart
        {...props}
        indicators={[indicator('a')]}
        compare={[{ key: 'x', candles: [], color: '#f00', name: 'X' }]}
        legend={{ volume: 'on', collapsed: true }}
        onLegendCollapse={onLegendCollapse}
      />,
    );
    expect(container.querySelector('.legend__indicator-name')).toBeNull();
    expect(container.querySelector('.legend__compare')).not.toBeNull();
    fireEvent.click(getByRole('button', { name: 'Expand legend (2)' }));
    expect(onLegendCollapse).toHaveBeenCalledWith(false);
  });
});
