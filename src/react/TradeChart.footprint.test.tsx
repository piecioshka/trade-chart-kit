// @vitest-environment jsdom
import { fromPartial } from '@total-typescript/shoehorn';
import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FootprintPrimitive } from '../footprint/FootprintPrimitive';
import type { FootprintBar } from '../footprint/types';
import { TradeChart, type TradeChartProps } from './TradeChart';

/** A 2D context that takes every call: the chart needs no pixels here. */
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

const barAt = (time: number): FootprintBar => ({
  time,
  levels: new Map([[100, { buy: 2, sell: 1 }]]),
});

const FEATURES = { footprint: true };

const props: TradeChartProps = {
  candles: [],
  timeframe: 60,
  precision: 2,
  legend: false,
  chartType: 'footprint',
  features: FEATURES,
};

describe('TradeChart footprint prop', () => {
  it('hands the bars to the footprint primitive, and the new ones on a change', () => {
    const update = vi.spyOn(FootprintPrimitive.prototype, 'update');
    const first = [barAt(0)];
    const { rerender } = render(<TradeChart {...props} footprint={first} />);
    expect(update).toHaveBeenCalledWith({ bars: first });
    const next = [barAt(0), barAt(60)];
    rerender(<TradeChart {...props} footprint={next} />);
    expect(update).toHaveBeenLastCalledWith({ bars: next });
  });

  it('hands nothing to a primitive while the feature is off', () => {
    const update = vi.spyOn(FootprintPrimitive.prototype, 'update');
    render(<TradeChart {...props} features={{}} footprint={[barAt(0)]} />);
    expect(update).not.toHaveBeenCalled();
  });
});
