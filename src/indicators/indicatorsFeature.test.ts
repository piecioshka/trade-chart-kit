// @vitest-environment jsdom
import { fromPartial } from '@total-typescript/shoehorn';
import {
  HistogramSeries,
  LineStyle,
  type IChartApi,
  type IPaneApi,
  type ISeriesApi,
  type SeriesType,
  type Time,
} from 'lightweight-charts';
import { describe, expect, it, vi } from 'vitest';
import type { CandlesKind } from '../core/types';
import type { Candle } from '../types';
import { IndicatorsFeature } from './indicatorsFeature';
import type { ChartIndicator, IndicatorOutput } from './types';

const LEVEL = '#9598a1';

const candles: Candle[] = Array.from({ length: 5 }, (_, index) => ({
  time: index * 60,
  open: 100,
  high: 110,
  low: 90,
  close: 105,
  volume: 1,
}));

interface FakeSeries {
  kind: 'line' | 'histogram';
  options: Record<string, unknown>;
  pane: number;
  setData: ReturnType<typeof vi.fn>;
  createPriceLine: ReturnType<typeof vi.fn>;
  api: ISeriesApi<SeriesType>;
}

interface FakePane {
  stretch: number;
  element: HTMLElement;
  api: IPaneApi<Time>;
}

function fakePane(): FakePane {
  const item: FakePane = {
    stretch: 1,
    element: document.createElement('div'),
    api: fromPartial<IPaneApi<Time>>({}),
  };
  item.api = fromPartial<IPaneApi<Time>>({
    getStretchFactor: () => item.stretch,
    setStretchFactor: (stretch: number) => {
      item.stretch = stretch;
    },
    getHTMLElement: () => item.element,
  });
  return item;
}

/** A chart that keeps its panes and series in lists, and the core's `addPane` on it. */
function fakeChart() {
  const panes: FakePane[] = [fakePane()];
  let series: FakeSeries[] = [];
  const addSeries = vi.fn(
    (definition: unknown, options: Record<string, unknown>, pane = 0) => {
      const item: FakeSeries = {
        kind: definition === HistogramSeries ? 'histogram' : 'line',
        options,
        pane,
        setData: vi.fn(),
        createPriceLine: vi.fn(),
        api: fromPartial<ISeriesApi<SeriesType>>({}),
      };
      item.api = fromPartial<ISeriesApi<SeriesType>>({
        setData: item.setData,
        createPriceLine: item.createPriceLine,
      });
      series = [...series, item];
      return item.api;
    },
  );
  const chart = fromPartial<IChartApi>({
    panes: () => panes.map((item) => item.api),
    addSeries,
    removeSeries: (api: ISeriesApi<SeriesType>) => {
      series = series.filter((item) => item.api !== api);
    },
  });
  const addPane = vi.fn((stretch = 1) => {
    const item = fakePane();
    item.stretch = stretch;
    panes.push(item);
    const main = panes[0];
    if (main) main.stretch = 3;
    return {
      index: panes.length - 1,
      remove: () => {
        panes.splice(panes.indexOf(item), 1);
      },
    };
  });
  return { chart, addPane, panes, series: () => series };
}

function setUp() {
  const fake = fakeChart();
  let candleHandler: (
    bars: readonly Candle[],
    kind: CandlesKind,
  ) => void = () => undefined;
  const feature = new IndicatorsFeature({
    extensions: fromPartial({
      chart: fake.chart,
      addPane: fake.addPane,
      candles: () => candles,
      onCandles: (
        handler: (bars: readonly Candle[], kind: CandlesKind) => void,
      ) => {
        candleHandler = handler;
        return () => undefined;
      },
    }),
    levelColor: () => LEVEL,
  });
  feature.sync(true);
  return {
    ...fake,
    feature,
    emitCandles: (kind: CandlesKind) => candleHandler(candles, kind),
  };
}

const lineOutput = (key: string, extra: Partial<IndicatorOutput> = {}) =>
  ({
    key,
    color: '#2962ff',
    kind: 'line',
    points: [{ time: 0, value: 1 }],
    ...extra,
  }) satisfies IndicatorOutput;

function indicator(
  id: string,
  placement: ChartIndicator['placement'],
  extra: Partial<ChartIndicator> = {},
): ChartIndicator {
  return {
    id,
    placement,
    compute: vi.fn(() => [lineOutput('main')]),
    name: id,
    fullName: id,
    ...extra,
  };
}

describe('IndicatorsFeature', () => {
  it('puts an overlay on the price pane and each pane indicator in a pane of its own', () => {
    const { feature, series, addPane } = setUp();
    feature.setIndicators([
      indicator('overlay', 'overlay'),
      indicator('a', 'pane'),
      indicator('b', 'pane'),
    ]);
    expect(addPane).toHaveBeenCalledTimes(2);
    const [overlay, first, second] = series();
    expect(overlay?.pane).toBe(0);
    expect(first?.pane).toBe(1);
    expect(second?.pane).toBe(2);
    expect(overlay?.options).toMatchObject({
      lastValueVisible: false,
      priceLineVisible: false,
      crosshairMarkerVisible: false,
    });
    const provider = overlay?.options.autoscaleInfoProvider;
    expect(typeof provider === 'function' && provider()).toBeNull();
    expect(overlay?.options.priceFormat).toBeUndefined();
    expect(first?.options).toMatchObject({
      lastValueVisible: true,
      priceFormat: { type: 'custom', minMove: 0.01 },
    });
    expect(first?.options.autoscaleInfoProvider).toBeUndefined();
  });

  it('reads pane figures in the compact format', () => {
    const { feature, series } = setUp();
    feature.setIndicators([indicator('a', 'pane')]);
    const format = series()[0]?.options.priceFormat;
    const formatter =
      typeof format === 'object' && format && 'formatter' in format
        ? format.formatter
        : null;
    expect(typeof formatter === 'function' && formatter(295_070_000)).toBe(
      '295.07M',
    );
  });

  it('draws the levels on the first output only, dashed, 1 px, in the level color', () => {
    const { feature, series } = setUp();
    feature.setIndicators([
      indicator('osc', 'pane', {
        levels: [30, 70],
        compute: () => [lineOutput('main'), lineOutput('signal')],
      }),
    ]);
    const [main, signal] = series();
    expect(main?.createPriceLine).toHaveBeenCalledTimes(2);
    expect(main?.createPriceLine).toHaveBeenCalledWith({
      price: 30,
      color: LEVEL,
      lineStyle: LineStyle.Dashed,
      lineWidth: 1,
      axisLabelVisible: false,
    });
    expect(main?.createPriceLine).toHaveBeenCalledWith(
      expect.objectContaining({ price: 70 }),
    );
    expect(signal?.createPriceLine).not.toHaveBeenCalled();
  });

  it('takes the line width, dash and opacity of the indicator', () => {
    const { feature, series } = setUp();
    feature.setIndicators([
      indicator('styled', 'overlay', {
        dash: 'dotted',
        opacity: 60,
        compute: () => [lineOutput('main', { color: '#ff0000' })],
      }),
      indicator('thin', 'overlay', {
        compute: () => [lineOutput('main', { thin: true })],
      }),
      indicator('wide', 'overlay', {
        lineWidth: 3,
        compute: () => [lineOutput('main', { thin: true })],
      }),
    ]);
    const [styled, thin, wide] = series();
    expect(styled?.options).toMatchObject({
      color: 'rgba(255, 0, 0, 0.6)',
      lineStyle: LineStyle.Dotted,
      lineWidth: 2,
    });
    expect(thin?.options).toMatchObject({
      lineStyle: LineStyle.Solid,
      lineWidth: 1,
    });
    expect(wide?.options.lineWidth).toBe(3);
  });

  it('draws a histogram output as a histogram in its tinted color', () => {
    const { feature, series } = setUp();
    feature.setIndicators([
      indicator('bars', 'pane', {
        opacity: 60,
        compute: () => [
          { key: 'bars', color: '#ff0000', kind: 'histogram', points: [] },
        ],
      }),
    ]);
    expect(series()[0]).toMatchObject({
      kind: 'histogram',
      options: { color: 'rgba(255, 0, 0, 0.6)' },
    });
  });

  it('breaks a line with gaps on the bars it has no value for', () => {
    const { feature, series } = setUp();
    feature.setIndicators([indicator('gaps', 'overlay', { gaps: true })]);
    expect(series()[0]?.setData).toHaveBeenCalledWith([
      { time: 0, value: 1 },
      { time: 60 },
      { time: 120 },
      { time: 180 },
      { time: 240 },
    ]);
  });

  it('gives a hidden indicator no series and no pane, and does not compute it', () => {
    const { feature, series, addPane } = setUp();
    const hidden = indicator('hidden', 'pane', { hidden: true });
    feature.setIndicators([hidden, indicator('overlay', 'overlay')]);
    expect(addPane).not.toHaveBeenCalled();
    expect(series()).toHaveLength(1);
    expect(hidden.compute).not.toHaveBeenCalled();
    expect(feature.outputs().map(({ id }) => id)).toEqual(['overlay']);
  });

  it('keeps dragged stretch when the pane count is unchanged', () => {
    const { feature, panes } = setUp();
    const list = [indicator('a', 'pane'), indicator('b', 'pane')];
    feature.setIndicators(list);
    panes.forEach((pane, index) => {
      pane.stretch = [5, 2, 0.5][index] ?? 1;
    });
    feature.setIndicators([...list]);
    expect(panes.map((pane) => pane.stretch)).toEqual([5, 2, 0.5]);
  });

  it('sets the default stretch when the pane count changes', () => {
    const { feature, panes } = setUp();
    feature.setIndicators([indicator('a', 'pane')]);
    panes.forEach((pane) => {
      pane.stretch = 7;
    });
    feature.setIndicators([indicator('a', 'pane'), indicator('b', 'pane')]);
    expect(panes.map((pane) => pane.stretch)).toEqual([3, 1, 1]);
  });

  it('refreshes only the indicators asked for, with new data on their series', () => {
    const { feature, series } = setUp();
    const a = indicator('a', 'overlay');
    const b = indicator('b', 'pane');
    feature.setIndicators([a, b]);
    const [seriesA, seriesB] = series();
    vi.mocked(a.compute).mockClear();
    vi.mocked(b.compute).mockClear();
    feature.refreshIndicators(['a']);
    expect(a.compute).toHaveBeenCalledTimes(1);
    expect(b.compute).not.toHaveBeenCalled();
    expect(seriesA?.setData).toHaveBeenCalledTimes(2);
    expect(seriesB?.setData).toHaveBeenCalledTimes(1);
    expect(series()).toHaveLength(2);
  });

  it('rebuilds when the output count changes', () => {
    const { feature, series } = setUp();
    let outputs = [lineOutput('main')];
    feature.setIndicators([
      indicator('a', 'overlay', { compute: () => outputs }),
    ]);
    const [before] = series();
    outputs = [lineOutput('main'), lineOutput('signal')];
    feature.refreshIndicators(['a']);
    expect(series()).toHaveLength(2);
    expect(series()[0]).not.toBe(before);
  });

  it('puts an output with its own scale on a scale of its own, fitted', () => {
    const { feature, series } = setUp();
    feature.setIndicators([
      indicator('a', 'overlay', {
        compute: () => [lineOutput('delta', { ownScale: true })],
      }),
    ]);
    expect(series()[0]?.options.priceScaleId).toBe('indicator:a:delta');
    expect(series()[0]?.options.autoscaleInfoProvider).toBeUndefined();
  });

  it('recomputes every visible indicator once on new bars, and not on a tick', () => {
    const { feature, emitCandles } = setUp();
    const a = indicator('a', 'overlay');
    const b = indicator('b', 'pane');
    const hidden = indicator('c', 'pane', { hidden: true });
    feature.setIndicators([a, b, hidden]);
    [a, b].forEach((item) => vi.mocked(item.compute).mockClear());
    emitCandles('reset');
    expect(a.compute).toHaveBeenCalledTimes(1);
    expect(b.compute).toHaveBeenCalledTimes(1);
    emitCandles('prepend');
    expect(a.compute).toHaveBeenCalledTimes(2);
    emitCandles('tick');
    expect(a.compute).toHaveBeenCalledTimes(2);
    expect(hidden.compute).not.toHaveBeenCalled();
  });

  it('lists the elements of its panes, top to bottom', () => {
    const { feature, panes } = setUp();
    feature.setIndicators([indicator('a', 'pane'), indicator('b', 'pane')]);
    expect(feature.paneElements()).toEqual(
      panes.slice(1).map((pane) => pane.element),
    );
  });

  it('removes its series and panes when turned off, and draws nothing until turned on', () => {
    const { feature, series, panes } = setUp();
    const a = indicator('a', 'pane');
    feature.setIndicators([a]);
    feature.sync(false);
    expect(series()).toHaveLength(0);
    expect(panes).toHaveLength(1);
    vi.mocked(a.compute).mockClear();
    feature.setIndicators([a]);
    feature.refreshIndicators(['a']);
    expect(feature.outputs()).toEqual([]);
    expect(a.compute).not.toHaveBeenCalled();
    feature.sync(true);
    expect(series()).toHaveLength(1);
    expect(panes).toHaveLength(2);
  });
});
