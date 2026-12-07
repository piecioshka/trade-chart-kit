import { fromPartial } from '@total-typescript/shoehorn';
import type { IChartApi, ISeriesPrimitive, Time } from 'lightweight-charts';
import { describe, expect, it, vi } from 'vitest';
import { CHART_PALETTES } from '../palette';
import type { Candle } from '../types';
import type { FootprintPrimitive } from './FootprintPrimitive';
import {
  FOOTPRINT_SPACING,
  FootprintFeature,
  type FootprintContext,
} from './footprintFeature';
import type { FootprintBar } from './types';

const candles: Candle[] = [
  { time: 0, open: 1, high: 2, low: 0.5, close: 1.5, volume: 1 },
];
const bars: FootprintBar[] = [
  { time: 0, levels: new Map([[1, { buy: 1, sell: 2 }]]) },
];

function setUp(initial: Partial<FootprintContext> = {}) {
  const state: FootprintContext = {
    chartType: 'footprint',
    priceVisible: true,
    precision: 2,
    palette: CHART_PALETTES.dark,
    ...initial,
  };
  const update = vi.fn();
  const detach = vi.fn();
  const attachPrimitive = vi.fn(
    (primitive: ISeriesPrimitive<Time>): (() => void) => {
      void primitive;
      return detach;
    },
  );
  let spacing = 6;
  const applyOptions = vi.fn((options: { barSpacing: number }) => {
    spacing = options.barSpacing;
  });
  const scrollToPosition = vi.fn();
  const chart = fromPartial<IChartApi>({
    timeScale: () => ({
      options: () => ({ barSpacing: spacing }),
      applyOptions,
      scrollToPosition,
    }),
  });
  const primitive = fromPartial<FootprintPrimitive>({ update });
  const feature = new FootprintFeature({
    extensions: { attachPrimitive, candles: () => candles, chart },
    state: () => state,
    createPrimitive: () => primitive,
  });
  return {
    feature,
    state,
    update,
    detach,
    attachPrimitive,
    applyOptions,
    scrollToPosition,
    spacing: () => spacing,
  };
}

describe('FootprintFeature', () => {
  it('attaches the primitive only while it is on', () => {
    const { feature, attachPrimitive, detach, update, applyOptions } = setUp();
    feature.refresh();
    feature.setBars(bars);
    expect(attachPrimitive).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
    expect(applyOptions).not.toHaveBeenCalled();
    feature.sync(true);
    feature.sync(true);
    expect(attachPrimitive).toHaveBeenCalledTimes(1);
    feature.sync(false);
    feature.sync(false);
    expect(detach).toHaveBeenCalledTimes(1);
  });

  it('hands the bars to the primitive, also the ones given before it was on', () => {
    const { feature, update } = setUp();
    feature.setBars(bars);
    feature.sync(true);
    expect(update).toHaveBeenCalledWith({ bars });
    const next = [...bars];
    feature.setBars(next);
    expect(update).toHaveBeenLastCalledWith({ bars: next });
  });

  it('passes the candles, the tick and the palette colors', () => {
    const { feature, update } = setUp({ precision: 3 });
    feature.sync(true);
    const palette = CHART_PALETTES.dark;
    expect(update).toHaveBeenLastCalledWith({
      candles,
      tick: 10 ** -3,
      background: palette.background,
      text: palette.text,
      up: palette.up,
      down: palette.down,
      visible: true,
    });
  });

  it('draws only for the footprint type with the price visible', () => {
    const { feature, state, update } = setUp({ priceVisible: false });
    feature.sync(true);
    expect(update).toHaveBeenLastCalledWith(
      expect.objectContaining({ visible: false }),
    );
    state.priceVisible = true;
    feature.refresh();
    expect(update).toHaveBeenLastCalledWith(
      expect.objectContaining({ visible: true }),
    );
    state.chartType = 'candles';
    feature.refresh();
    expect(update).toHaveBeenLastCalledWith(
      expect.objectContaining({ visible: false }),
    );
  });

  it('widens the bars on entering the type and brings the spacing back on leaving', () => {
    const { feature, state, spacing, scrollToPosition } = setUp({
      chartType: 'candles',
    });
    feature.sync(true);
    expect(spacing()).toBe(6);
    state.chartType = 'footprint';
    feature.refresh();
    feature.refresh();
    expect(spacing()).toBe(FOOTPRINT_SPACING);
    expect(scrollToPosition).toHaveBeenCalledTimes(1);
    expect(scrollToPosition).toHaveBeenCalledWith(2, false);
    state.chartType = 'candles';
    feature.refresh();
    expect(spacing()).toBe(6);
  });

  it('hiding the price keeps the wide bars', () => {
    const { feature, state, spacing } = setUp();
    feature.sync(true);
    state.priceVisible = false;
    feature.refresh();
    expect(spacing()).toBe(FOOTPRINT_SPACING);
  });

  it('turning it off in the footprint type brings the spacing back', () => {
    const { feature, spacing } = setUp();
    feature.sync(true);
    expect(spacing()).toBe(FOOTPRINT_SPACING);
    feature.sync(false);
    expect(spacing()).toBe(6);
  });
});
