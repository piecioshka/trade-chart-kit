// @vitest-environment jsdom
import { fromPartial } from '@total-typescript/shoehorn';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ChartIndicator } from '../indicators/types';
import { CHART_PALETTES } from '../palette';
import type { Candle } from '../types';
import { TradeChartCore } from './TradeChartCore';
import type { TradeChartEvents } from './types';

/** A 2D context that takes every call: the core's events need no pixels. */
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

const bar = (time: number, close = 105): Candle => ({
  time,
  open: 100,
  high: 110,
  low: 90,
  close,
  volume: 1,
});

const bars = [bar(0), bar(60), bar(120)];

/** An indicator with one line on the closes, and a tail on the live close. */
const closes: ChartIndicator = {
  id: 'closes',
  placement: 'overlay',
  compute: (candles) => [
    {
      key: 'main',
      color: '#2962ff',
      kind: 'line',
      points: candles.map(({ time, close }) => ({ time, value: close })),
    },
  ],
  tail: () => (live) => [{ value: live.close }],
  name: 'Closes',
  fullName: 'Closes',
};

const empty: ChartIndicator = {
  id: 'empty',
  placement: 'overlay',
  compute: () => [],
  name: 'Empty',
  fullName: 'Empty',
};

let cores: TradeChartCore[] = [];

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    fakeContext,
  );
  // The chart sizes itself with a ResizeObserver and watches the device pixel ratio.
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

/** A core with indicators on, and a log of its indicator events in the order they came. */
function setUp() {
  const container = document.createElement('div');
  document.body.append(container);
  const log: string[] = [];
  const onCrosshair = vi.fn<NonNullable<TradeChartEvents['onCrosshair']>>(
    (info) => log.push(`crosshair ${JSON.stringify(info.indicatorValues)}`),
  );
  const core = new TradeChartCore(
    container,
    {
      palette: CHART_PALETTES.dark,
      timeframeSeconds: 60,
      precision: 2,
      features: { indicators: true },
    },
    {
      onCrosshair,
      onIndicatorsUpdate: (kind) => log.push(`update ${kind}`),
    },
  );
  cores.push(core);
  return { core, container, log, onCrosshair };
}

describe('TradeChartCore indicators', () => {
  it('reports each update before the latest values, once per change of the bars', () => {
    const { core, log } = setUp();
    core.setCandles(bars);
    core.setIndicators([closes]);
    expect(log).toEqual([
      'update full',
      'crosshair {}',
      'update full',
      'crosshair {"closes":[105]}',
    ]);
    log.splice(0);
    core.setCandles([...bars.slice(0, -1), bar(120, 107)]);
    core.setCandles([...bars, bar(180, 108)]);
    core.setCandles([bar(60), bar(120)]);
    expect(log).toEqual([
      'update tick',
      'crosshair {"closes":[107]}',
      'update bar',
      'crosshair {"closes":[108]}',
      'update full',
      'crosshair {"closes":[105]}',
    ]);
  });

  it('reports a refresh only when it drew something', () => {
    const { core, log } = setUp();
    core.setCandles(bars);
    core.setIndicators([closes, empty]);
    log.splice(0);
    core.refreshIndicators(['empty']);
    expect(log).toEqual([]);
    core.refreshIndicators(['closes']);
    expect(log).toEqual([
      'update full',
      'crosshair {"closes":[105],"empty":[]}',
    ]);
  });

  it('leaves a double-click off every indicator line to the next handlers', () => {
    const { core, container } = setUp();
    core.setCandles(bars);
    core.setIndicators([closes]);
    const host = vi.fn();
    core.extensions.onPointer('dblclick', host);
    container.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(host).toHaveBeenCalledTimes(1);
  });
});
