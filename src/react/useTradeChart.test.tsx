// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultStyle, type ChartDrawing } from '../drawings/model';
import type { CompareEntry } from '../compare/types';
import type { ChartIndicator } from '../indicators/types';
import { TradeChart, type TradeChartProps } from './TradeChart';

/** The core's setters the React chart calls, recorded per created core. */
const cores = vi.hoisted(() => {
  const created: Record<string, ReturnType<typeof vi.fn>>[] = [];
  /** What `indicatorPaneElements()` gives, for the pane headers. */
  const paneElements: HTMLElement[] = [];
  return { created, paneElements };
});

// The core needs a real canvas; the props it receives are what these tests look at.
vi.mock('../core/TradeChartCore', () => ({
  TradeChartCore: class {
    readonly extensions = {};
    constructor() {
      const setters: Record<string, ReturnType<typeof vi.fn>> = {
        indicatorPaneElements: vi.fn(() => cores.paneElements),
      };
      cores.created.push(setters);
      return new Proxy(this, {
        get(target, key, receiver) {
          if (typeof key !== 'string' || key === 'then' || key in target)
            return Reflect.get(target, key, receiver);
          setters[key] ??= vi.fn();
          return setters[key];
        },
      });
    }
  },
}));

afterEach(() => {
  cleanup();
  cores.created.splice(0);
  cores.paneElements.splice(0);
});

const line = (id: string): ChartDrawing => ({
  id,
  kind: 'hline',
  points: [{ time: 0, price: 100 }],
  style: defaultStyle('hline'),
  text: '',
});

const BASE: TradeChartProps = {
  candles: [],
  timeframe: 3600,
  precision: 2,
  legend: false,
};

/** The calls of one setter on the only core. */
function calls(name: string): unknown[][] {
  expect(cores.created).toHaveLength(1);
  return cores.created[0]?.[name]?.mock.calls ?? [];
}

describe('TradeChart drawing props', () => {
  it('passes the drawings, the selection and the tool to the core', () => {
    const drawings = [line('a')];
    render(
      <TradeChart
        {...BASE}
        drawings={drawings}
        selectedDrawingId="a"
        tool="trend"
      />,
    );
    expect(calls('setDrawings')).toEqual([[drawings]]);
    expect(calls('setSelectedDrawing')).toEqual([['a']]);
    expect(calls('setTool')).toEqual([['trend']]);
  });

  it('passes them again when the props change', () => {
    const first = [line('a')];
    const next = [line('a'), line('b')];
    const { rerender } = render(
      <TradeChart {...BASE} drawings={first} selectedDrawingId="a" />,
    );
    rerender(
      <TradeChart
        {...BASE}
        drawings={next}
        selectedDrawingId="b"
        tool="hline"
      />,
    );
    expect(calls('setDrawings')).toEqual([[first], [next]]);
    expect(calls('setSelectedDrawing')).toEqual([['a'], ['b']]);
    expect(calls('setTool')).toEqual([['cursor'], ['hline']]);
  });

  it('gives the core the same empty list on every render without the props', () => {
    const { rerender } = render(<TradeChart {...BASE} />);
    rerender(<TradeChart {...BASE} precision={3} />);
    const drawings = calls('setDrawings')[0]?.[0];
    const alerts = calls('setAlerts')[0]?.[0];
    expect(drawings).toEqual([]);
    expect(Object.isFrozen(drawings)).toBe(true);
    expect(Object.isFrozen(alerts)).toBe(true);
    // Another chart gets the very same empty list.
    cleanup();
    cores.created.splice(0);
    render(<TradeChart {...BASE} />);
    expect(calls('setDrawings')[0]?.[0]).toBe(drawings);
  });

  it('does not pass the selection or the tool again for an unrelated prop', () => {
    const drawings = [line('a')];
    const { rerender } = render(
      <TradeChart {...BASE} drawings={drawings} tool="trend" />,
    );
    rerender(
      <TradeChart {...BASE} drawings={drawings} tool="trend" precision={3} />,
    );
    expect(calls('setDrawings')).toHaveLength(1);
    expect(calls('setTool')).toHaveLength(1);
  });
});

describe('TradeChart indicator and compare props', () => {
  const indicator = (id: string): ChartIndicator => ({
    id,
    placement: 'overlay',
    name: id,
    fullName: id,
    compute: () => [],
  });

  it('passes the indicators and the compared entries to the core', () => {
    const indicators = [indicator('a')];
    const compare: CompareEntry[] = [
      { key: 'x', candles: [], color: '#f00', name: 'X' },
    ];
    render(<TradeChart {...BASE} indicators={indicators} compare={compare} />);
    expect(calls('setIndicators')).toEqual([[indicators]]);
    expect(calls('setCompare')).toEqual([[compare]]);
  });

  it('calls setIndicators again when the list changes', () => {
    const first = [indicator('a')];
    const next = [indicator('a'), indicator('b')];
    const { rerender } = render(<TradeChart {...BASE} indicators={first} />);
    rerender(<TradeChart {...BASE} indicators={first} precision={3} />);
    rerender(<TradeChart {...BASE} indicators={next} />);
    expect(calls('setIndicators')).toEqual([[first], [next]]);
  });

  it('does not pass a new array of the same items again, but a changed item', () => {
    const a = indicator('a');
    const entry: CompareEntry = {
      key: 'x',
      candles: [],
      color: '#f00',
      name: 'X',
    };
    const { rerender } = render(
      <TradeChart {...BASE} indicators={[a]} compare={[entry]} />,
    );
    rerender(<TradeChart {...BASE} indicators={[a]} compare={[entry]} />);
    expect(calls('setIndicators')).toHaveLength(1);
    expect(calls('setCompare')).toHaveLength(1);
    const changed = { ...a, hidden: true };
    rerender(
      <TradeChart
        {...BASE}
        indicators={[changed]}
        compare={[{ ...entry, hidden: true }]}
      />,
    );
    expect(calls('setIndicators')).toEqual([[[a]], [[changed]]]);
    expect(calls('setCompare')).toHaveLength(2);
  });

  it('heads the panes only while the indicators feature is on', async () => {
    cores.paneElements.push(document.createElement('div'));
    const pane: ChartIndicator = { ...indicator('a'), placement: 'pane' };
    const indicators = [pane];
    const props = { ...BASE, indicators };
    const { rerender } = render(
      <TradeChart {...props} features={{ indicators: true }} />,
    );
    await waitFor(() =>
      expect(screen.queryByTestId('pane-name')).not.toBeNull(),
    );
    rerender(<TradeChart {...props} features={{ indicators: false }} />);
    expect(screen.queryByTestId('pane-name')).toBeNull();
    rerender(<TradeChart {...props} features={{ indicators: true }} />);
    await waitFor(() =>
      expect(screen.queryByTestId('pane-name')).not.toBeNull(),
    );
  });
});
