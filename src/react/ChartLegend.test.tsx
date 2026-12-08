// @vitest-environment jsdom
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ChartIndicator } from '../indicators/types';
import { DEFAULT_TEXTS } from '../types';
import { ChartLegend, type ChartLegendProps } from './ChartLegend';
import { TradeChart } from './TradeChart';
import { TradeChartLegend } from './TradeChartLegend';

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
    expect(flat(container.querySelector('.trade-chart-legend__ohlc'))).toBe(
      'O80.00H81.00L79.50C80.50+0.63%Vol1.20K',
    );
  });

  it('renders placeholders without a bar', () => {
    const { container } = render(<ChartLegend {...BASE} />);
    expect(flat(container.querySelector('.trade-chart-legend__ohlc'))).toBe(
      'O-H-L-C--Vol-',
    );
  });

  it('falls back to the newest bar and hides values when collapsed', () => {
    const last = { time: 1, open: 1, high: 2, low: 1, close: 2, volume: 5 };
    const { container, rerender } = render(
      <ChartLegend {...BASE} last={last} />,
    );
    expect(
      container.querySelector('.trade-chart-legend__ohlc')?.textContent,
    ).toContain('2.00');
    rerender(<ChartLegend {...BASE} last={last} collapsed />);
    expect(container.querySelector('.trade-chart-legend__ohlc')).toBeNull();
  });

  it('prefixes the instrument like the reference legend', () => {
    const { container } = render(
      <ChartLegend {...BASE} title="BRN" instrument="Brent crude oil" />,
    );
    expect(
      container.querySelector('.trade-chart-legend__instrument')?.textContent,
    ).toBe('· Brent crude oil');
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
    expect(container.querySelector('.trade-chart-legend')).not.toBeNull();
  });

  it('renders no legend for legend={false}', () => {
    const { container } = render(<TradeChart {...props} legend={false} />);
    expect(container.querySelector('.trade-chart-legend')).toBeNull();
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
    expect(
      container.querySelectorAll('.trade-chart-legend__indicator'),
    ).toHaveLength(4);
    expect(
      container.querySelector('.trade-chart-legend__volume-name[data-hidden]'),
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
    expect(
      container.querySelector('.trade-chart-legend__indicator-name'),
    ).toBeNull();
    expect(
      container.querySelector('.trade-chart-legend__compare'),
    ).not.toBeNull();
    fireEvent.click(getByRole('button', { name: 'Expand legend (2)' }));
    expect(onLegendCollapse).toHaveBeenCalledWith(false);
  });
});

describe('TradeChart accessibility props', () => {
  const props = {
    candles: [],
    timeframe: 60,
    precision: 2,
    legend: false as const,
  };
  const canvasBox = (container: HTMLElement) =>
    container.querySelector('.trade-chart-host__canvas');

  it('labels the canvas holder as a group and hides its canvases', () => {
    const { container } = render(
      <TradeChart {...props} ariaLabel="Price chart" ariaDescribedBy="sum" />,
    );
    const box = canvasBox(container);
    const canvas = document.createElement('canvas');
    box?.append(canvas);
    expect(box?.getAttribute('role')).toBe('group');
    expect(box?.getAttribute('aria-label')).toBe('Price chart');
    expect(box?.getAttribute('aria-describedby')).toBe('sum');
  });

  it('hides canvases present at mount and added later', async () => {
    const { container } = render(<TradeChart {...props} ariaLabel="Chart" />);
    const box = canvasBox(container);
    const later = document.createElement('canvas');
    box?.append(later);
    await waitFor(() => expect(later.getAttribute('aria-hidden')).toBe('true'));
    const nested = document.createElement('div');
    const deep = document.createElement('canvas');
    nested.append(deep);
    box?.append(nested);
    await waitFor(() => expect(deep.getAttribute('aria-hidden')).toBe('true'));
  });

  it('hides canvases that exist when the label is set', () => {
    const { container, rerender } = render(<TradeChart {...props} />);
    const box = canvasBox(container);
    const canvas = document.createElement('canvas');
    box?.append(canvas);
    rerender(<TradeChart {...props} ariaLabel="Chart" />);
    expect(canvas.getAttribute('aria-hidden')).toBe('true');
    expect(box?.hasAttribute('aria-describedby')).toBe(false);
  });

  it('leaves the markup alone without a label', async () => {
    const { container } = render(<TradeChart {...props} />);
    const labeled = render(<TradeChart {...props} ariaLabel="Other" />);
    const box = canvasBox(container);
    const canvas = document.createElement('canvas');
    box?.append(canvas);
    // A labeled chart's observer hiding its new canvas proves the observers had their turn.
    const probe = document.createElement('canvas');
    canvasBox(labeled.container)?.append(probe);
    await waitFor(() => expect(probe.getAttribute('aria-hidden')).toBe('true'));
    expect(box?.hasAttribute('role')).toBe(false);
    expect(box?.hasAttribute('aria-label')).toBe(false);
    expect(box?.hasAttribute('aria-describedby')).toBe(false);
    expect(canvas.hasAttribute('aria-hidden')).toBe(false);
  });

  it('shows the canvases again when the label goes, and hides them when it comes back', async () => {
    const { container, rerender } = render(
      <TradeChart {...props} ariaLabel="Chart" />,
    );
    const box = canvasBox(container);
    const canvas = document.createElement('canvas');
    box?.append(canvas);
    await waitFor(() =>
      expect(canvas.getAttribute('aria-hidden')).toBe('true'),
    );
    rerender(<TradeChart {...props} />);
    expect(container.querySelectorAll('canvas[aria-hidden]')).toHaveLength(0);
    rerender(<TradeChart {...props} ariaLabel="Chart" />);
    expect(canvas.getAttribute('aria-hidden')).toBe('true');
  });

  it('keeps aria-hidden on a canvas that had it before the label came', () => {
    const { container, rerender } = render(<TradeChart {...props} />);
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvasBox(container)?.append(canvas);
    rerender(<TradeChart {...props} ariaLabel="Chart" />);
    rerender(<TradeChart {...props} />);
    expect(canvas.getAttribute('aria-hidden')).toBe('true');
  });

  it('gives a canvas its own aria-hidden value back when the label goes', () => {
    const { container, rerender } = render(<TradeChart {...props} />);
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'false');
    canvasBox(container)?.append(canvas);
    rerender(<TradeChart {...props} ariaLabel="Chart" />);
    expect(canvas.getAttribute('aria-hidden')).toBe('true');
    rerender(<TradeChart {...props} />);
    expect(canvas.getAttribute('aria-hidden')).toBe('false');
  });

  it('shows the canvases again on unmount', async () => {
    const { container, unmount } = render(
      <TradeChart {...props} ariaLabel="Chart" />,
    );
    const box = canvasBox(container);
    const canvas = document.createElement('canvas');
    box?.append(canvas);
    await waitFor(() =>
      expect(canvas.getAttribute('aria-hidden')).toBe('true'),
    );
    unmount();
    expect(canvas.hasAttribute('aria-hidden')).toBe(false);
  });
});

describe('legend.extra time', () => {
  const bar = (time: number) => ({
    time,
    open: 1,
    high: 2,
    low: 1,
    close: 2,
    volume: 5,
  });
  const base = {
    options: {},
    precision: 2,
    texts: DEFAULT_TEXTS.legend,
    indicators: [],
    compare: [],
    compareChanges: {},
    collapsed: false,
    onCollapse: () => undefined,
    volumeValue: true,
  };

  it('gets the bar under the pointer, else the newest, null without bars', () => {
    const extra = vi.fn(() => null);
    const options = { extra };
    const hover = { candle: bar(7), time: 7, indicatorValues: {} };
    const rest = { candle: null, time: null, indicatorValues: {} };
    render(
      <TradeChartLegend
        {...base}
        options={options}
        info={hover}
        last={bar(9)}
      />,
    );
    expect(extra).toHaveBeenLastCalledWith(7);
    render(
      <TradeChartLegend
        {...base}
        options={options}
        info={rest}
        last={bar(9)}
      />,
    );
    expect(extra).toHaveBeenLastCalledWith(9);
    render(
      <TradeChartLegend {...base} options={options} info={rest} last={null} />,
    );
    expect(extra).toHaveBeenLastCalledWith(null);
  });
});

describe('TradeChart legend.extra', () => {
  const candle = { time: 42, open: 1, high: 2, low: 1, close: 2, volume: 5 };

  it('renders the node for the shown bar after the values row', () => {
    const extra = vi.fn((time: number | null) => <i>bar {String(time)}</i>);
    const { container } = render(
      <TradeChart
        candles={[candle]}
        timeframe={60}
        precision={2}
        legend={{ extra }}
      />,
    );
    const slot = container.querySelector('.trade-chart-legend__extra');
    expect(slot?.textContent).toBe('bar 42');
    expect(extra).toHaveBeenCalledWith(42);
    expect(
      slot?.previousElementSibling?.classList.contains(
        'trade-chart-legend__ohlc',
      ),
    ).toBe(true);
  });

  it.each([false, null, undefined, ''])(
    'adds no element when extra returns %s',
    (value) => {
      const { container } = render(
        <TradeChart
          candles={[candle]}
          timeframe={60}
          precision={2}
          legend={{ extra: () => value }}
        />,
      );
      expect(container.querySelector('.trade-chart-legend__extra')).toBeNull();
    },
  );

  it('adds no element without extra', () => {
    const { container } = render(
      <TradeChart candles={[]} timeframe={60} precision={2} legend={{}} />,
    );
    expect(container.querySelector('.trade-chart-legend__extra')).toBeNull();
  });
});

describe('TradeChart legend volume value', () => {
  const candle = { time: 42, open: 1, high: 2, low: 1, close: 2, volume: 5 };
  const values = (container: HTMLElement) =>
    container.querySelector('.trade-chart-legend__ohlc')?.textContent ?? '';

  it('hides the volume value while the volume feature is off', () => {
    const { container } = render(
      <TradeChart
        candles={[candle]}
        timeframe={60}
        precision={2}
        features={{ volume: false }}
      />,
    );
    expect(values(container)).toContain(DEFAULT_TEXTS.legend.open);
    expect(values(container)).not.toContain(DEFAULT_TEXTS.legend.volume);
  });

  it('shows the volume value with the feature on or left out', () => {
    for (const features of [{ volume: true }, undefined]) {
      const { container } = render(
        <TradeChart
          candles={[candle]}
          timeframe={60}
          precision={2}
          features={features}
        />,
      );
      expect(values(container)).toContain(DEFAULT_TEXTS.legend.volume);
      cleanup();
    }
  });
});

describe('legend class names', () => {
  it('carries only prefixed legend classes', () => {
    const { container } = render(
      <TradeChart
        candles={[{ time: 1, open: 1, high: 2, low: 1, close: 2, volume: 5 }]}
        timeframe={60}
        precision={2}
        indicators={[
          {
            id: 'a',
            placement: 'pane',
            name: 'a',
            fullName: 'a 14',
            compute: () => [],
          },
        ]}
        compare={[{ key: 'x', candles: [], color: '#f00', name: 'X' }]}
        legend={{ volume: 'on', extra: () => 'x' }}
        onIndicatorEdit={() => undefined}
      />,
    );
    expect(container.querySelector('.trade-chart-legend__ohlc')).not.toBeNull();
    expect(
      container.querySelectorAll('[class^="legend"], [class*=" legend"]'),
    ).toHaveLength(0);
  });
});

describe('TradeChart legend volume without the feature', () => {
  const candle = { time: 42, open: 1, high: 2, low: 1, close: 2, volume: 5 };
  // With an edit handler the volume row's name is a `__volume-name` button.
  const chart = {
    candles: [candle],
    timeframe: 60,
    precision: 2,
    onVolumeEdit: () => undefined,
  };

  it('drops the volume row and its count while the volume feature is off', () => {
    const { getByRole } = render(
      <TradeChart
        {...chart}
        features={{ volume: false }}
        legend={{ volume: 'on', collapsed: true }}
      />,
    );
    expect(getByRole('button', { name: 'Expand legend' })).not.toBeNull();
    cleanup();
    const expanded = render(
      <TradeChart
        {...chart}
        features={{ volume: false }}
        legend={{ volume: 'on' }}
      />,
    );
    expect(
      expanded.container.querySelector('.trade-chart-legend__volume-name'),
    ).toBeNull();
  });

  it('keeps the volume row and its count with the feature on', () => {
    const { getByRole } = render(
      <TradeChart {...chart} legend={{ volume: 'on', collapsed: true }} />,
    );
    expect(getByRole('button', { name: 'Expand legend (1)' })).not.toBeNull();
    cleanup();
    const expanded = render(
      <TradeChart {...chart} legend={{ volume: 'on' }} />,
    );
    expect(
      expanded.container.querySelector('.trade-chart-legend__volume-name'),
    ).not.toBeNull();
  });

  it('hides and shows the volume again when the feature toggles at runtime', () => {
    const values = (root: HTMLElement) =>
      root.querySelector('.trade-chart-legend__ohlc')?.textContent ?? '';
    const vol = DEFAULT_TEXTS.legend.volume;
    const { container, rerender } = render(
      <TradeChart {...chart} legend={{ volume: 'on' }} />,
    );
    expect(values(container)).toContain(vol);
    rerender(
      <TradeChart
        {...chart}
        features={{ volume: false }}
        legend={{ volume: 'on' }}
      />,
    );
    expect(values(container)).not.toContain(vol);
    expect(
      container.querySelector('.trade-chart-legend__volume-name'),
    ).toBeNull();
    rerender(
      <TradeChart
        {...chart}
        features={{ volume: true }}
        legend={{ volume: 'on' }}
      />,
    );
    expect(values(container)).toContain(vol);
    expect(
      container.querySelector('.trade-chart-legend__volume-name'),
    ).not.toBeNull();
  });
});
