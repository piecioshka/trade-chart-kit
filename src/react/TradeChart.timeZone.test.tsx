// @vitest-environment jsdom
import { fromPartial } from '@total-typescript/shoehorn';
import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { TradeChartCore } from '../core/TradeChartCore';
import { TradeChart, type TradeChartProps } from './TradeChart';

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

/** 2026-03-02T00:00:00Z, a Monday. */
const MARCH_2 = 1_772_409_600;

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
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('TradeChart label zone', () => {
  it('switches the label zone when the timeframe prop changes', () => {
    const ready: TradeChartCore[] = [];
    const props: TradeChartProps = {
      candles: [],
      timeframe: 86_400,
      precision: 2,
      legend: false,
      timeZone: 'America/New_York',
      onReady: (core) => ready.push(core),
    };
    const { rerender } = render(<TradeChart {...props} />);
    const [core] = ready;
    expect(core?.formatCrosshairTime(MARCH_2)).toBe('Mon 2026-03-02');
    rerender(<TradeChart {...props} timeframe={3600} />);
    expect(ready).toHaveLength(1);
    expect(core?.formatCrosshairTime(MARCH_2)).toBe('Sun 2026-03-01 19:00');
    rerender(<TradeChart {...props} timeframe={86_400} />);
    expect(core?.formatCrosshairTime(MARCH_2)).toBe('Mon 2026-03-02');
  });
});
