// @vitest-environment jsdom
import { fromPartial } from '@total-typescript/shoehorn';
import {
  HistogramSeries,
  LineStyle,
  type IChartApi,
  type IPaneApi,
  type ISeriesApi,
  type MouseEventParams,
  type SeriesType,
  type Time,
} from 'lightweight-charts';
import { describe, expect, it, vi } from 'vitest';
import type { CandlesKind, PointerHit, PointerKind } from '../core/types';
import type { Tool } from '../drawings/drawingTools';
import type { Candle } from '../types';
import { IndicatorsFeature } from './indicatorsFeature';
import type { ChartIndicator, IndicatorOutput } from './types';

const LEVEL = '#9598a1';

const initialCandles: Candle[] = Array.from({ length: 5 }, (_, index) => ({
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
  update: ReturnType<typeof vi.fn>;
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
        update: vi.fn(),
        createPriceLine: vi.fn(),
        api: fromPartial<ISeriesApi<SeriesType>>({}),
      };
      item.api = fromPartial<ISeriesApi<SeriesType>>({
        setData: item.setData,
        update: item.update,
        createPriceLine: item.createPriceLine,
        seriesType: () => (item.kind === 'histogram' ? 'Histogram' : 'Line'),
        getPane: () => fromPartial<IPaneApi<Time>>({ paneIndex: () => pane }),
        // A price is its own y, so a test picks the distance of a click.
        priceToCoordinate: (price: number) => price,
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

interface SetUpOptions {
  tool?: Tool;
  drawingAt?: string | null;
  alertIdAt?: string | null;
}

function setUp(options: SetUpOptions = {}) {
  const fake = fakeChart();
  let bars: readonly Candle[] = initialCandles;
  let doubleClick: (hit: PointerHit) => boolean | void = () => undefined;
  const events = { onIndicatorEdit: vi.fn() };
  const feature = new IndicatorsFeature({
    extensions: fromPartial({
      chart: fake.chart,
      addPane: fake.addPane,
      candles: () => bars,
      onPointer: (
        type: PointerKind,
        handler: (hit: PointerHit) => boolean | void,
      ) => {
        if (type === 'dblclick') doubleClick = handler;
        return () => undefined;
      },
    }),
    levelColor: () => LEVEL,
    events: () => events,
    tool: () => options.tool ?? 'cursor',
    drawingAt: () => options.drawingAt ?? null,
    alertIdAt: () => options.alertIdAt ?? null,
  });
  feature.sync(true);
  return {
    ...fake,
    feature,
    events,
    /** New bars as the core gives them, and the feature's update for them. */
    setCandles: (next: readonly Candle[], kind: CandlesKind) => {
      bars = next;
      return feature.candlesChanged(kind);
    },
    emitCandles: (kind: CandlesKind) => feature.candlesChanged(kind),
    doubleClick: () =>
      doubleClick(fromPartial<PointerHit>({ x: 10, y: 50 })) === true,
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
      lineStyle: LineStyle.LargeDashed,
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
      lineStyle: LineStyle.SparseDotted,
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

  it('recomputes every visible indicator once on other bars, and not on a tick of one with a tail', () => {
    const { feature, emitCandles } = setUp();
    const tail = () => () => [{ value: 1 }];
    const a = indicator('a', 'overlay', { tail });
    const b = indicator('b', 'pane', { tail });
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

const bar = (time: number, close = 105): Candle => ({
  time,
  open: 100,
  high: 110,
  low: 90,
  close,
  volume: 1,
});

/** The bars with the live one ticked to a new close. */
const ticked = (bars: readonly Candle[], close: number): Candle[] => [
  ...bars.slice(0, -1),
  bar(bars.at(-1)?.time ?? 0, close),
];

const appended = (bars: readonly Candle[]): Candle[] => [
  ...bars,
  bar((bars.at(-1)?.time ?? 0) + 60),
];

describe('IndicatorsFeature turned off', () => {
  it('has no pane elements and no crosshair values while off, though given indicators', () => {
    const { feature } = setUp();
    feature.sync(false);
    feature.setIndicators([indicator('a', 'pane'), indicator('b', 'overlay')]);
    expect(feature.paneElements()).toEqual([]);
    expect(feature.crosshairMoved(fromPartial<MouseEventParams>({}))).toEqual(
      {},
    );
  });
});

describe('IndicatorsFeature live updates', () => {
  it('builds the tail once per set of closed bars and runs it on every tick', () => {
    const { feature, series, setCandles } = setUp();
    const live = vi.fn((candle: Candle) => [{ value: candle.close }]);
    const tail = vi.fn(() => live);
    const a = indicator('a', 'overlay', { tail });
    feature.setIndicators([a]);
    vi.mocked(a.compute).mockClear();
    const first = ticked(initialCandles, 106);
    expect(setCandles(first, 'tick')).toBe('tick');
    const second = ticked(first, 107);
    expect(setCandles(second, 'tick')).toBe('tick');
    expect(tail).toHaveBeenCalledTimes(1);
    expect(tail).toHaveBeenCalledWith(second.slice(0, -1));
    expect(live).toHaveBeenCalledTimes(2);
    expect(series()[0]?.update).toHaveBeenLastCalledWith({
      time: 240,
      value: 107,
    });
    expect(a.compute).not.toHaveBeenCalled();
  });

  it('builds the tail again on a new bar and puts the new live bar', () => {
    const { feature, series, setCandles } = setUp();
    const tail = vi.fn(() => (candle: Candle) => [{ value: candle.close }]);
    feature.setIndicators([indicator('a', 'overlay', { tail })]);
    setCandles(ticked(initialCandles, 106), 'tick');
    const next = appended(initialCandles);
    expect(setCandles(next, 'append')).toBe('bar');
    expect(tail).toHaveBeenCalledTimes(2);
    expect(tail).toHaveBeenLastCalledWith(next.slice(0, -1));
    expect(series()[0]?.update).toHaveBeenLastCalledWith({
      time: 300,
      value: 105,
    });
  });

  it('takes the last point of a full compute without a tail', () => {
    const { feature, series, setCandles } = setUp();
    feature.setIndicators([
      indicator('a', 'overlay', {
        compute: (bars) => [
          lineOutput('main', {
            points: bars.map(({ time, close }) => ({ time, value: close })),
          }),
        ],
      }),
    ]);
    setCandles(ticked(initialCandles, 108), 'tick');
    expect(series()[0]?.update).toHaveBeenCalledWith({
      time: 240,
      value: 108,
    });
  });

  it('clears the live bar of a line with gaps when the tail has no value there', () => {
    const { feature, series, setCandles } = setUp();
    feature.setIndicators([
      indicator('a', 'overlay', { gaps: true, tail: () => () => [null] }),
    ]);
    setCandles(ticked(initialCandles, 106), 'tick');
    expect(series()[0]?.update).toHaveBeenCalledWith({ time: 240 });
  });

  it('leaves a once-per-bar indicator alone on ticks and recomputes it once on a new bar', () => {
    const { feature, series, setCandles } = setUp();
    const tail = vi.fn(() => () => [{ value: 1 }]);
    const a = indicator('a', 'pane', { updates: 'bar', tail });
    feature.setIndicators([a]);
    vi.mocked(a.compute).mockClear();
    const seriesA = series()[0];
    seriesA?.setData.mockClear();
    setCandles(ticked(initialCandles, 106), 'tick');
    expect(a.compute).not.toHaveBeenCalled();
    expect(seriesA?.update).not.toHaveBeenCalled();
    expect(setCandles(appended(initialCandles), 'append')).toBe('bar');
    expect(a.compute).toHaveBeenCalledTimes(1);
    expect(seriesA?.setData).toHaveBeenCalledTimes(1);
    expect(seriesA?.update).not.toHaveBeenCalled();
    expect(tail).not.toHaveBeenCalled();
  });

  it('reports a full update for other bars, and nothing while off', () => {
    const { feature, setCandles } = setUp();
    feature.setIndicators([indicator('a', 'overlay')]);
    expect(setCandles(initialCandles, 'reset')).toBe('full');
    expect(setCandles(initialCandles, 'prepend')).toBe('full');
    feature.sync(false);
    expect(setCandles(ticked(initialCandles, 106), 'tick')).toBeNull();
  });

  it('tells whether a change of the list or a refresh drew anything', () => {
    const { feature } = setUp();
    expect(feature.setIndicators([indicator('a', 'overlay')])).toBe(true);
    expect(feature.refreshIndicators(['a'])).toBe(true);
    expect(feature.refreshIndicators(['b'])).toBe(false);
    feature.sync(false);
    expect(feature.setIndicators([indicator('a', 'overlay')])).toBe(false);
  });

  it('tells that a refresh of indicators without outputs drew nothing', () => {
    const { feature } = setUp();
    feature.setIndicators([
      indicator('empty', 'overlay', { compute: () => [] }),
      indicator('a', 'overlay'),
    ]);
    expect(feature.refreshIndicators(['empty'])).toBe(false);
    expect(feature.refreshIndicators(['empty', 'a'])).toBe(true);
  });

  it('keeps the latest values on the newest bar, through ticks', () => {
    const { feature, setCandles } = setUp();
    feature.setIndicators([
      indicator('a', 'overlay', {
        compute: () => [
          lineOutput('main', { points: [{ time: 240, value: 1 }] }),
          lineOutput('old', { points: [{ time: 180, value: 2 }] }),
        ],
        tail: () => (live) => [{ value: live.close }, null],
      }),
      indicator('hidden', 'overlay', { hidden: true }),
    ]);
    expect(feature.latestValues()).toEqual({ a: [1] });
    setCandles(ticked(initialCandles, 109), 'tick');
    expect(feature.latestValues()).toEqual({ a: [109] });
    feature.sync(false);
    expect(feature.latestValues()).toEqual({});
  });

  it('reads the values under the crosshair from the series', () => {
    const { feature, series } = setUp();
    feature.setIndicators([
      indicator('a', 'overlay', {
        compute: () => [lineOutput('main'), lineOutput('signal')],
      }),
      indicator('b', 'pane'),
    ]);
    const [main, , other] = series();
    const param = fromPartial<MouseEventParams>({
      seriesData: new Map([
        [main?.api, { time: 60, value: 3 }],
        [other?.api, { time: 60, value: 4 }],
      ]),
    });
    expect(feature.crosshairMoved(param)).toEqual({ a: [3], b: [4] });
  });
});

describe('IndicatorsFeature double-click', () => {
  /** The crosshair at y 50 of a pane, with each series at a value (its y). */
  function hover(
    feature: IndicatorsFeature,
    data: [FakeSeries | undefined, number][],
    paneIndex = 0,
  ): void {
    feature.crosshairMoved(
      fromPartial<MouseEventParams>({
        point: fromPartial({ x: 10, y: 50 }),
        paneIndex,
        seriesData: new Map(
          data.map(([item, value]) => [item?.api, { time: 60, value }]),
        ),
      }),
    );
  }

  it('opens the indicator whose line runs near the point in the clicked pane', () => {
    const { feature, series, events, doubleClick } = setUp();
    feature.setIndicators([indicator('a', 'overlay'), indicator('b', 'pane')]);
    const [a, b] = series();
    hover(feature, [
      [a, 80],
      [b, 54],
    ]);
    expect(doubleClick()).toBe(false);
    expect(events.onIndicatorEdit).not.toHaveBeenCalled();
    hover(feature, [[b, 54]], 1);
    expect(doubleClick()).toBe(true);
    expect(events.onIndicatorEdit).toHaveBeenCalledWith('b');
    hover(feature, [[a, 44]]);
    expect(doubleClick()).toBe(true);
    expect(events.onIndicatorEdit).toHaveBeenLastCalledWith('a');
  });

  it('does nothing with another tool, on a drawing or on an alert line of the price pane', () => {
    const cases: SetUpOptions[] = [
      { tool: 'trend' },
      { drawingAt: 'd1' },
      { alertIdAt: 'alert-1' },
    ];
    cases.forEach((options) => {
      const { feature, series, events, doubleClick } = setUp(options);
      feature.setIndicators([indicator('a', 'overlay')]);
      hover(feature, [[series()[0], 50]]);
      expect(doubleClick()).toBe(false);
      expect(events.onIndicatorEdit).not.toHaveBeenCalled();
    });
  });

  it('opens a pane line though a drawing or an alert line is at the same point of the price pane', () => {
    const { feature, series, events, doubleClick } = setUp({
      alertIdAt: 'alert-1',
      drawingAt: 'd1',
    });
    feature.setIndicators([indicator('b', 'pane')]);
    hover(feature, [[series()[0], 50]], 1);
    expect(doubleClick()).toBe(true);
    expect(events.onIndicatorEdit).toHaveBeenCalledWith('b');
  });
});
