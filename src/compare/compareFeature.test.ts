// @vitest-environment jsdom
import { fromPartial } from '@total-typescript/shoehorn';
import type {
  IChartApi,
  ISeriesApi,
  MouseEventParams,
  SeriesType,
} from 'lightweight-charts';
import { describe, expect, it, vi } from 'vitest';
import type { Candle } from '../types';
import { CompareFeature } from './compareFeature';
import type { CompareEntry } from './types';

const bar = (time: number, close: number): Candle => ({
  time,
  open: close,
  high: close,
  low: close,
  close,
  volume: 1,
});

const mainBars: Candle[] = [bar(0, 100), bar(60, 101), bar(120, 102)];

interface FakeSeries {
  options: Record<string, unknown>;
  setData: ReturnType<typeof vi.fn>;
  update: ReturnType<typeof vi.fn>;
  applyOptions: ReturnType<typeof vi.fn>;
  api: ISeriesApi<SeriesType>;
}

function setUp(from = 0) {
  let series: FakeSeries[] = [];
  let bars: readonly Candle[] = mainBars;
  let range: { from: number; to: number } | null = { from, to: 2 };
  const chart = fromPartial<IChartApi>({
    addSeries: (_definition: unknown, options: Record<string, unknown>) => {
      const item: FakeSeries = {
        options,
        setData: vi.fn(),
        update: vi.fn(),
        applyOptions: vi.fn(),
        api: fromPartial<ISeriesApi<SeriesType>>({}),
      };
      item.api = fromPartial<ISeriesApi<SeriesType>>({
        setData: item.setData,
        update: item.update,
        applyOptions: item.applyOptions,
      });
      series = [...series, item];
      return item.api;
    },
    removeSeries: (api: ISeriesApi<SeriesType>) => {
      series = series.filter((item) => item.api !== api);
    },
    timeScale: () => ({ getVisibleLogicalRange: () => range }),
  });
  const onCompareChange = vi.fn();
  const feature = new CompareFeature({
    extensions: fromPartial({ chart, candles: () => bars }),
    events: () => ({ onCompareChange }),
  });
  feature.sync(true);
  onCompareChange.mockClear();
  return {
    feature,
    onCompareChange,
    series: () => series,
    setBars: (next: readonly Candle[]) => {
      bars = next;
    },
    setRange: (next: { from: number; to: number }) => {
      range = next;
    },
  };
}

const entry = (
  key: string,
  closes: number[],
  extra: Partial<CompareEntry> = {},
): CompareEntry => ({
  key,
  name: key,
  color: '#ff9800',
  candles: closes.map((close, index) => bar(index * 60, close)),
  ...extra,
});

const hover = (time: number | null) =>
  fromPartial<MouseEventParams>({
    time: time ?? undefined,
    point: time === null ? undefined : { x: 1, y: 1 },
  });

describe('CompareFeature', () => {
  it('draws one line per visible entry with the compare line options', () => {
    const { feature, series } = setUp();
    feature.setCompare([entry('a', [10, 11, 12]), entry('b', [20, 21, 22])]);
    expect(series()).toHaveLength(2);
    expect(series()[0]?.options).toMatchObject({
      color: '#ff9800',
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: true,
    });
    expect(series()[0]?.setData).toHaveBeenCalledTimes(1);
  });

  it('draws and reports nothing for a hidden entry', () => {
    const { feature, series, onCompareChange } = setUp();
    feature.setCompare([
      entry('a', [10, 11, 12]),
      entry('b', [20, 22, 24], { hidden: true }),
    ]);
    expect(series()).toHaveLength(1);
    expect(onCompareChange).toHaveBeenLastCalledWith({
      a: expect.closeTo(20, 5),
    });
    expect(feature.comparedCloses().map(({ key }) => key)).toEqual(['a']);
    feature.setCompare([entry('a', [10, 11, 12]), entry('b', [20, 22, 24])]);
    expect(series()).toHaveLength(2);
    expect(onCompareChange).toHaveBeenLastCalledWith({
      a: expect.closeTo(20, 5),
      b: expect.closeTo(20, 5),
    });
  });

  it('changes a color without recreating the line', () => {
    const { feature, series } = setUp();
    feature.setCompare([entry('a', [10, 11, 12])]);
    const first = series()[0];
    feature.setCompare([entry('a', [10, 11, 12], { color: '#00bcd4' })]);
    expect(series()).toHaveLength(1);
    expect(series()[0]).toBe(first);
    expect(first?.applyOptions).toHaveBeenCalledWith({ color: '#00bcd4' });
  });

  it('removes the series of a removed key', () => {
    const { feature, series } = setUp();
    feature.setCompare([entry('a', [10, 11, 12]), entry('b', [20, 21, 22])]);
    feature.setCompare([entry('b', [20, 21, 22])]);
    expect(series()).toHaveLength(1);
    expect(feature.comparedCloses().map(({ key }) => key)).toEqual(['b']);
  });

  it('updates only the last point on a tick and skips an unchanged value', () => {
    const { feature, series } = setUp();
    const compared = entry('a', [10, 11, 12]);
    const candles = [...compared.candles];
    feature.setCompare([{ ...compared, candles }]);
    const line = series()[0];
    line?.setData.mockClear();
    line?.update.mockClear();
    feature.candlesChanged('tick');
    expect(line?.update).not.toHaveBeenCalled();
    candles[2] = bar(120, 14);
    feature.candlesChanged('tick');
    expect(line?.update).toHaveBeenCalledTimes(1);
    expect(line?.update).toHaveBeenCalledWith({ time: 120, value: 14 });
    expect(line?.setData).not.toHaveBeenCalled();
  });

  it('does a full sync when the live bar has no point', () => {
    const { feature, series, setBars } = setUp();
    feature.setCompare([entry('a', [10, 11])]);
    const line = series()[0];
    line?.setData.mockClear();
    line?.update.mockClear();
    setBars([...mainBars, bar(180, 103)]);
    feature.candlesChanged('tick');
    expect(line?.update).toHaveBeenCalledWith({ time: 180, value: 11 });
    expect(feature.comparedCloses()[0]?.points.at(-1)).toEqual({
      time: 180,
      value: 11,
    });
  });

  it('measures from the first visible bar and reports again on range and crosshair', () => {
    const { feature, onCompareChange, setRange } = setUp();
    feature.setCompare([entry('a', [10, 11, 12])]);
    expect(onCompareChange).toHaveBeenLastCalledWith({
      a: expect.closeTo(20, 5),
    });
    setRange({ from: 1, to: 2 });
    feature.rangeChanged();
    expect(onCompareChange).toHaveBeenLastCalledWith({
      a: expect.closeTo(9.09, 2),
    });
    feature.crosshairMoved(hover(60));
    expect(onCompareChange).toHaveBeenLastCalledWith({ a: 0 });
    const calls = onCompareChange.mock.calls.length;
    feature.crosshairMoved(hover(60));
    expect(onCompareChange).toHaveBeenCalledTimes(calls);
    feature.crosshairMoved(hover(null));
    expect(onCompareChange).toHaveBeenLastCalledWith({
      a: expect.closeTo(9.09, 2),
    });
  });

  it('draws and reports nothing while off', () => {
    const { feature, series, onCompareChange } = setUp();
    feature.setCompare([entry('a', [10, 11, 12])]);
    feature.sync(false);
    expect(series()).toHaveLength(0);
    onCompareChange.mockClear();
    feature.rangeChanged();
    feature.crosshairMoved(hover(60));
    feature.candlesChanged('reset');
    expect(onCompareChange).not.toHaveBeenCalled();
    expect(feature.comparedCloses()).toEqual([]);
  });
});
