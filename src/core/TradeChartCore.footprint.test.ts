// @vitest-environment jsdom
import { fromPartial } from '@total-typescript/shoehorn';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { UserPriceAlerts } from '../alerts/plugin/user-price-alerts';
import { DrawingsPrimitive } from '../drawings/DrawingsPrimitive';
import { FOOTPRINT_SPACING } from '../footprint/footprintFeature';
import { FootprintPrimitive } from '../footprint/FootprintPrimitive';
import { CHART_PALETTES } from '../palette';
import type { Candle } from '../types';
import { TradeChartCore } from './TradeChartCore';
import type { CoreFeatures } from './types';

function fakeContext(): CanvasRenderingContext2D {
  const fields: Record<string | symbol, unknown> = {};
  const context = new Proxy(fields, {
    get: (target, key) => {
      if (key in target) return target[key];
      if (key === 'measureText') return () => ({ width: 10 });
      if (key === 'getLineDash') return () => [];
      return () => undefined;
    },
    set: (target, key, value) => {
      target[key] = value;
      return true;
    },
  });
  return fromPartial<CanvasRenderingContext2D>(context);
}

const bars: Candle[] = [0, 60, 120].map((time) => ({
  time,
  open: 100,
  high: 110,
  low: 90,
  close: 105,
  volume: 1,
}));

let cores: TradeChartCore[] = [];

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    fakeContext,
  );
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    },
  );
  vi.stubGlobal('matchMedia', () =>
    fromPartial<MediaQueryList>({
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
    }),
  );
});

afterEach(() => {
  cores.forEach((core) => core.destroy());
  cores = [];
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function setUp(features: Partial<CoreFeatures>) {
  const container = document.createElement('div');
  document.body.append(container);
  const core = new TradeChartCore(container, {
    palette: CHART_PALETTES.dark,
    timeframeSeconds: 60,
    precision: 2,
    features,
  });
  cores.push(core);
  core.setCandles(bars);
  return core;
}

/** The bar spacings the core asked the time scale for from now on. */
function spyOnSpacing(core: TradeChartCore): number[] {
  const asked: number[] = [];
  const timeScale = core.extensions.chart.timeScale();
  const apply = timeScale.applyOptions.bind(timeScale);
  vi.spyOn(timeScale, 'applyOptions').mockImplementation((options) => {
    if (options.barSpacing !== undefined) asked.push(options.barSpacing);
    apply(options);
  });
  return asked;
}

/** Reads the kinds of the primitives attached to the price series from now on, bottom first. */
function trackLayers(core: TradeChartCore): () => string[] {
  const order: unknown[] = [];
  const series = core.extensions.priceSeries();
  const attach = series.attachPrimitive.bind(series);
  const detach = series.detachPrimitive.bind(series);
  vi.spyOn(series, 'attachPrimitive').mockImplementation((primitive) => {
    order.push(primitive);
    attach(primitive);
  });
  vi.spyOn(series, 'detachPrimitive').mockImplementation((primitive) => {
    order.splice(order.indexOf(primitive), 1);
    detach(primitive);
  });
  return () => order.map(kind);
}

function kind(primitive: unknown): string {
  if (primitive instanceof FootprintPrimitive) return 'footprint';
  if (primitive instanceof UserPriceAlerts) return 'alerts';
  if (primitive instanceof DrawingsPrimitive) return 'drawings';
  return 'other';
}

describe('TradeChartCore layers', () => {
  const orders: [string, Partial<CoreFeatures>[]][] = [
    [
      'footprint first',
      [{ footprint: true }, { priceAlerts: true }, { drawings: true }],
    ],
    [
      'footprint last',
      [{ drawings: true }, { priceAlerts: true }, { footprint: true }],
    ],
    [
      'footprint between',
      [{ priceAlerts: true }, { footprint: true }, { drawings: true }],
    ],
  ];

  it.each(orders)(
    'puts the footprint under the alerts and the drawings (%s)',
    (_, steps) => {
      const core = setUp({});
      const layers = trackLayers(core);
      steps.forEach((step) => core.setFeatures(step));
      expect(layers()).toEqual(['footprint', 'alerts', 'drawings']);
    },
  );
});

describe('TradeChartCore footprint', () => {
  it('leaves the bar spacing alone while the feature is off', () => {
    const core = setUp({});
    const asked = spyOnSpacing(core);
    core.setChartType('footprint');
    core.setFootprint([]);
    core.setChartType('candles');
    expect(asked).toEqual([]);
  });

  it('widens the bars in the footprint type and restores them after', () => {
    const core = setUp({ footprint: true });
    const asked = spyOnSpacing(core);
    const before = core.extensions.chart.timeScale().options().barSpacing;
    core.setChartType('footprint');
    expect(asked).toEqual([FOOTPRINT_SPACING]);
    core.setChartType('candles');
    expect(asked).toEqual([FOOTPRINT_SPACING, before]);
  });

  it('detaches the primitive when the feature goes off in the footprint type', () => {
    const core = setUp({ footprint: true });
    core.setChartType('footprint');
    const series = core.extensions.priceSeries();
    const detach = vi.spyOn(series, 'detachPrimitive');
    core.setFeatures({ footprint: false });
    expect(detach).toHaveBeenCalledTimes(1);
    expect(detach.mock.calls[0]?.[0]).toBeInstanceOf(FootprintPrimitive);
  });

  it('passes an empty list on to the primitive', () => {
    const update = vi.spyOn(FootprintPrimitive.prototype, 'update');
    const core = setUp({ footprint: true });
    core.setChartType('footprint');
    core.setFootprint([]);
    expect(update).toHaveBeenLastCalledWith({ bars: [] });
  });

  it('gives the primitive the new colors as soon as the palette changes', () => {
    const update = vi.spyOn(FootprintPrimitive.prototype, 'update');
    const core = setUp({ footprint: true });
    core.setChartType('footprint');
    update.mockClear();
    const light = CHART_PALETTES.light;
    core.setPalette(light);
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({
        background: light.background,
        text: light.text,
        up: light.up,
        down: light.down,
        visible: true,
      }),
    );
  });
});
