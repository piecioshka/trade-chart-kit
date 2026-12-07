import { fromPartial } from '@total-typescript/shoehorn';
import type {
  IPaneApi,
  ISeriesApi,
  MouseEventParams,
  SeriesType,
  Time,
} from 'lightweight-charts';
import { describe, expect, it, vi } from 'vitest';
import type { Candle } from '../types';
import {
  DOUBLE_CLICK_PX,
  latestValues,
  liveSeriesPoint,
  livePoints,
  liveTail,
  seriesNear,
  seriesValues,
} from './liveUpdates';
import type { ChartIndicator, IndicatorOutput } from './types';

const bar = (time: number, close = 100): Candle => ({
  time,
  open: 100,
  high: 110,
  low: 90,
  close,
  volume: 1,
});

const bars = [bar(0), bar(60), bar(120)];

function indicator(extra: Partial<ChartIndicator> = {}): ChartIndicator {
  return {
    id: 'a',
    placement: 'overlay',
    compute: () => [],
    name: 'a',
    fullName: 'a',
    ...extra,
  };
}

const output = (points: IndicatorOutput['points']): IndicatorOutput => ({
  key: 'main',
  color: '#2962ff',
  kind: 'line',
  points,
});

describe('liveTail', () => {
  it('builds the tail on the closed bars and keeps it while they stay the same', () => {
    const live = vi.fn(() => [{ value: 1 }]);
    const tail = vi.fn(() => live);
    const first = liveTail(indicator({ tail }), bars, undefined);
    expect(tail).toHaveBeenCalledWith(bars.slice(0, -1));
    const ticked = [...bars.slice(0, -1), bar(120, 101)];
    expect(liveTail(indicator({ tail }), ticked, first)).toBe(first);
    expect(tail).toHaveBeenCalledTimes(1);
    const appended = [...ticked, bar(180)];
    expect(liveTail(indicator({ tail }), appended, first)).not.toBe(first);
    expect(tail).toHaveBeenCalledTimes(2);
  });

  it('has no computer for an indicator without a tail', () => {
    expect(liveTail(indicator(), bars, undefined).compute).toBeNull();
  });
});

describe('livePoints', () => {
  it('puts the tail values on the live bar', () => {
    const tail = liveTail(
      indicator({ tail: () => () => [{ value: 5, color: '#f00' }, null] }),
      bars,
      undefined,
    );
    const computeAll = vi.fn(() => []);
    expect(livePoints(tail, bar(120), computeAll)).toEqual([
      { time: 120, value: 5, color: '#f00' },
      null,
    ]);
    expect(computeAll).not.toHaveBeenCalled();
  });

  it('takes the last point of each output of a full compute without a tail', () => {
    const tail = liveTail(indicator(), bars, undefined);
    const points = livePoints(tail, bar(120), () => [
      output([
        { time: 60, value: 1 },
        { time: 120, value: 2 },
      ]),
      output([]),
    ]);
    expect(points).toEqual([{ time: 120, value: 2 }, null]);
  });
});

describe('liveSeriesPoint', () => {
  const tint = (color: string) => `tinted ${color}`;

  it('gives a line its value and a histogram bar its tinted color', () => {
    const point = { time: 120, value: 3, color: '#f00' };
    expect(liveSeriesPoint(point, 'Line', 120, tint, false)).toEqual({
      time: 120,
      value: 3,
    });
    expect(liveSeriesPoint(point, 'Histogram', 120, tint, false)).toEqual({
      time: 120,
      value: 3,
      color: 'tinted #f00',
    });
  });

  it('clears the live bar of a line that breaks, and leaves the others', () => {
    expect(liveSeriesPoint(null, 'Line', 120, tint, true)).toEqual({
      time: 120,
    });
    expect(liveSeriesPoint(null, 'Line', 120, tint, false)).toBeNull();
  });
});

describe('latestValues', () => {
  it('keeps the values whose point is on the newest bar', () => {
    expect(
      latestValues(
        [{ time: 120, value: 1 }, { time: 60, value: 2 }, null],
        120,
      ),
    ).toEqual([1]);
  });
});

/** A series in a pane that turns a price into the same y. */
function fakeSeries(pane: number): ISeriesApi<SeriesType> {
  return fromPartial<ISeriesApi<SeriesType>>({
    getPane: () => fromPartial<IPaneApi<Time>>({ paneIndex: () => pane }),
    priceToCoordinate: (price: number) => price,
  });
}

function params(
  data: [ISeriesApi<SeriesType>, number][],
  extra: Partial<MouseEventParams> = {},
): MouseEventParams {
  return fromPartial<MouseEventParams>({
    point: fromPartial({ x: 10, y: 50 }),
    paneIndex: 0,
    seriesData: new Map(
      data.map(([series, value]) => [
        series,
        { time: fromPartial<Time>(120), value },
      ]),
    ),
    ...extra,
  });
}

describe('seriesValues', () => {
  it('reads the values of the series at the crosshair', () => {
    const a = fakeSeries(0);
    const b = fakeSeries(0);
    expect(seriesValues([a, b], params([[a, 7]]))).toEqual([7]);
  });
});

describe('seriesNear', () => {
  it('takes a line within the distance in the clicked pane', () => {
    const series = fakeSeries(0);
    expect(seriesNear(series, params([[series, 50 + DOUBLE_CLICK_PX]]))).toBe(
      true,
    );
    expect(
      seriesNear(series, params([[series, 50 + DOUBLE_CLICK_PX + 1]])),
    ).toBe(false);
  });

  it('skips a line in another pane', () => {
    const series = fakeSeries(1);
    expect(seriesNear(series, params([[series, 50]]))).toBe(false);
    expect(seriesNear(series, params([[series, 50]], { paneIndex: 1 }))).toBe(
      true,
    );
  });
});
