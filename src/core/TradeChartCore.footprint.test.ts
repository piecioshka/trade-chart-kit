// @vitest-environment jsdom
import { fromPartial } from '@total-typescript/shoehorn';
import type {
  IPrimitivePaneRenderer,
  SeriesAttachedParameter,
  Time,
} from 'lightweight-charts';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { UserPriceAlerts } from '../alerts/plugin/user-price-alerts';
import { DrawingsPrimitive } from '../drawings/DrawingsPrimitive';
import { FOOTPRINT_SPACING } from '../footprint/footprintFeature';
import { FootprintPrimitive } from '../footprint/FootprintPrimitive';
import type { FootprintBar } from '../footprint/types';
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

/** One bar of trades at 60 s: delta +1.2K. */
const tradesAt60: FootprintBar = {
  time: 60,
  levels: new Map([
    [98, { buy: 1500, sell: 300 }],
    [96, { buy: 10, sell: 40 }],
  ]),
};

/**
 * Turns the footprint on and returns what the primitive the core attached writes when drawn.
 * The jsdom chart has no size, so the primitive is pointed at a fake pane with room for the bar.
 */
function attachedFootprint(core: TradeChartCore): () => string[] {
  const attached: FootprintPrimitive[] = [];
  const series = core.extensions.priceSeries();
  const attach = series.attachPrimitive.bind(series);
  vi.spyOn(series, 'attachPrimitive').mockImplementation((primitive) => {
    if (primitive instanceof FootprintPrimitive) attached.push(primitive);
    attach(primitive);
  });
  core.setFeatures({ footprint: true });
  const [primitive] = attached;
  if (!primitive) throw new Error('the core attached no footprint');
  primitive.attached(
    fromPartial<SeriesAttachedParameter<Time>>({
      requestUpdate: () => undefined,
      series: {
        coordinateToPrice: (y: number) => 100 - y / 10,
        priceToCoordinate: (price: number) => (100 - price) * 10,
      },
      chart: {
        timeScale: () => ({
          options: () => ({ barSpacing: 90 }),
          timeToCoordinate: () => 400,
        }),
        options: () => ({ layout: { fontFamily: 'sans-serif' } }),
      },
    }),
  );
  return () => {
    const texts: string[] = [];
    const context = fakeContext();
    context.fillText = (text: string) => {
      texts.push(text);
    };
    const target = fromPartial<Parameters<IPrimitivePaneRenderer['draw']>[0]>({
      useMediaCoordinateSpace: (
        callback: (scope: {
          context: CanvasRenderingContext2D;
          mediaSize: { width: number; height: number };
        }) => void,
      ) => callback({ context, mediaSize: { width: 800, height: 400 } }),
    });
    primitive.paneViews()[0]?.renderer()?.draw(target);
    return texts;
  };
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
    const index = order.indexOf(primitive);
    if (index !== -1) order.splice(index, 1);
    detach(primitive);
  });
  return () => order.map(kind);
}

function kind(primitive: unknown): string {
  if (primitive instanceof FootprintPrimitive) return 'footprint';
  if (primitive instanceof UserPriceAlerts) return 'alerts';
  if (primitive instanceof DrawingsPrimitive) return 'drawings';
  return 'host';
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
    'puts the footprint under the alerts and the drawings, a host primitive over all (%s)',
    (_, steps) => {
      const core = setUp({});
      const layers = trackLayers(core);
      core.extensions.attachPrimitive({});
      steps.forEach((step) => core.setFeatures(step));
      expect(layers()).toEqual(['footprint', 'alerts', 'drawings', 'host']);
    },
  );
});

/**
 * The bar spacings asked for from now on, on a time scale that keeps whatever spacing it gets:
 * the jsdom one has no width and clamps it, so a zoom would not show.
 */
function spacingOnWideScale(core: TradeChartCore, start: number): number[] {
  const asked: number[] = [];
  let spacing = start;
  const timeScale = core.extensions.chart.timeScale();
  const options = timeScale.options.bind(timeScale);
  const apply = timeScale.applyOptions.bind(timeScale);
  vi.spyOn(timeScale, 'options').mockImplementation(() => ({
    ...options(),
    barSpacing: spacing,
  }));
  vi.spyOn(timeScale, 'applyOptions').mockImplementation((patch) => {
    if (patch.barSpacing !== undefined) {
      spacing = patch.barSpacing;
      asked.push(patch.barSpacing);
    }
    apply(patch);
  });
  return asked;
}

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

  it('keeps the wide bars of a chart created in the footprint type once candles arrive', () => {
    const container = document.createElement('div');
    document.body.append(container);
    const options = {
      palette: CHART_PALETTES.dark,
      timeframeSeconds: 60,
      precision: 2,
      features: { footprint: true },
    };
    const plain = new TradeChartCore(container, options);
    cores.push(plain);
    const opening = plain.extensions.chart.timeScale().options().barSpacing;
    const core = new TradeChartCore(container, {
      ...options,
      chartType: 'footprint',
    });
    cores.push(core);
    const asked = spyOnSpacing(core);
    core.setCandles(bars);
    expect(asked).toEqual([]);
    core.setChartType('candles');
    expect(asked).toEqual([opening]);
    core.setChartType('footprint');
    expect(asked).toEqual([opening, FOOTPRINT_SPACING]);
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

  it('draws the bars given with setFootprint, and none after an empty list', () => {
    const core = setUp({});
    core.setChartType('footprint');
    const drawn = attachedFootprint(core);
    expect(drawn()).toEqual([]);
    core.setFootprint([tradesAt60]);
    expect(drawn()).toContain('+1.2K');
    core.setFootprint([]);
    expect(drawn()).toEqual([]);
  });

  it('draws the bars given before the feature was turned on', () => {
    const core = setUp({});
    core.setChartType('footprint');
    core.setFootprint([tradesAt60]);
    const drawn = attachedFootprint(core);
    expect(drawn()).toContain('+1.2K');
  });

  it('hides the cells while the price is hidden and draws them again after', () => {
    const core = setUp({});
    core.setChartType('footprint');
    const drawn = attachedFootprint(core);
    core.setFootprint([tradesAt60]);
    core.setPriceVisible(false);
    expect(drawn()).toEqual([]);
    core.setPriceVisible(true);
    expect(drawn()).toContain('+1.2K');
  });

  it('draws nothing in the candles type', () => {
    const core = setUp({});
    const drawn = attachedFootprint(core);
    core.setFootprint([tradesAt60]);
    expect(drawn()).toEqual([]);
    core.setChartType('footprint');
    expect(drawn()).toContain('+1.2K');
  });

  it('brings back the spacing of the latest zoom after each footprint round', () => {
    const core = setUp({ footprint: true });
    const asked = spacingOnWideScale(core, 6);
    const timeScale = core.extensions.chart.timeScale();
    [4, 9].forEach((zoom) => {
      core.setChartType('footprint');
      core.setChartType('candles');
      timeScale.applyOptions({ barSpacing: zoom });
    });
    core.setChartType('footprint');
    core.setChartType('candles');
    expect(asked).toEqual([
      FOOTPRINT_SPACING,
      6,
      4,
      FOOTPRINT_SPACING,
      4,
      9,
      FOOTPRINT_SPACING,
      9,
    ]);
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
