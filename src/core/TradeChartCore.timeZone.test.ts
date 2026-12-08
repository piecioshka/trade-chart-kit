// @vitest-environment jsdom
import { fromPartial } from '@total-typescript/shoehorn';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CHART_PALETTES } from '../palette';
import type { Candle } from '../types';
import { CorePrimitives } from './corePrimitives';
import { TradeChartCore } from './TradeChartCore';

/** A 2D context that takes every call: the labels need no pixels. */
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

const HOUR = 3600;
const DAY = 86_400;
/** 2026-03-02T00:00:00Z, a Monday. */
const MARCH_2 = 1_772_409_600;
/** 2026-10-25T01:00:00Z, the first hour of winter time in Warsaw. */
const OCTOBER_25 = 1_792_890_000;

const bar = (time: number): Candle => ({
  time,
  open: 100,
  high: 110,
  low: 90,
  close: 105,
  volume: 1,
});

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

function setUp(timeframeSeconds: number, timeZone: string): TradeChartCore {
  const container = document.createElement('div');
  document.body.append(container);
  const core = new TradeChartCore(container, {
    palette: CHART_PALETTES.dark,
    timeframeSeconds,
    precision: 2,
    timeZone,
  });
  cores.push(core);
  return core;
}

describe('TradeChartCore time zone of the labels', () => {
  it('labels a daily bar by its UTC day in any zone', () => {
    const core = setUp(DAY, 'America/New_York');
    core.setCandles([bar(MARCH_2)]);
    expect(core.formatCrosshairTime(MARCH_2)).toBe('Mon 2026-03-02');
    expect(core.exportColumns().rows[0]?.[0]).toBe('2026-03-02 00:00');
  });

  it('labels intraday bars in the given zone, across a clock change', () => {
    const core = setUp(HOUR, 'Europe/Warsaw');
    core.setCandles([bar(OCTOBER_25 - HOUR), bar(OCTOBER_25)]);
    expect(core.formatCrosshairTime(OCTOBER_25 - HOUR)).toBe(
      'Sun 2026-10-25 02:00',
    );
    expect(core.formatCrosshairTime(OCTOBER_25)).toBe('Sun 2026-10-25 02:00');
    expect(core.exportColumns().rows.map((row) => row[0])).toEqual([
      '2026-10-25 02:00',
      '2026-10-25 02:00',
    ]);
  });

  it('switches the label zone with the timeframe, both ways', () => {
    const core = setUp(DAY, 'America/New_York');
    expect(core.formatCrosshairTime(MARCH_2)).toBe('Mon 2026-03-02');
    core.setTimeframe(HOUR);
    expect(core.formatCrosshairTime(MARCH_2)).toBe('Sun 2026-03-01 19:00');
    core.setTimeframe(DAY);
    expect(core.formatCrosshairTime(MARCH_2)).toBe('Mon 2026-03-02');
  });

  it('keeps daily labels in UTC when the zone changes', () => {
    const core = setUp(DAY, 'UTC');
    core.setTimeZone('Asia/Tokyo');
    expect(core.formatCrosshairTime(MARCH_2 + 20 * HOUR)).toBe(
      'Mon 2026-03-02',
    );
    core.setTimeframe(HOUR);
    expect(core.formatCrosshairTime(MARCH_2 + 20 * HOUR)).toBe(
      'Tue 2026-03-03 05:00',
    );
  });

  it('gives the axis clock UTC on daily bars and the chart zone below them', () => {
    const setClock = vi.spyOn(CorePrimitives.prototype, 'setClock');
    const core = setUp(DAY, 'America/New_York');
    expect(setClock.mock.lastCall?.[0].timeZone).toBe('UTC');
    core.setTimeframe(HOUR);
    expect(setClock.mock.lastCall?.[0].timeZone).toBe('America/New_York');
    core.setTimeZone('Europe/Warsaw');
    expect(setClock.mock.lastCall?.[0].timeZone).toBe('Europe/Warsaw');
    core.setTimeframe(DAY);
    expect(setClock.mock.lastCall?.[0].timeZone).toBe('UTC');
  });
});
