// @vitest-environment jsdom
import { fromPartial } from '@total-typescript/shoehorn';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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

const bars: Candle[] = [0, 60, 120].map((time) => ({
  time,
  open: 100,
  high: 110,
  low: 90,
  close: 105,
  volume: 1,
}));

const nextFrame = (): Promise<void> =>
  new Promise((resolve) => requestAnimationFrame(() => resolve()));

/** A core whose price-scale reports land in `onAutoScaleChange`, with auto scale off. */
async function setUp() {
  const container = document.createElement('div');
  document.body.append(container);
  const onAutoScaleChange =
    vi.fn<NonNullable<TradeChartEvents['onAutoScaleChange']>>();
  const core = new TradeChartCore(
    container,
    { palette: CHART_PALETTES.dark, timeframeSeconds: 60, precision: 2 },
    { onAutoScaleChange },
  );
  cores.push(core);
  core.setCandles(bars);
  // The library binds the price axis to its scale on the first paint.
  await nextFrame();
  core.setAutoScale(false);
  onAutoScaleChange.mockClear();
  // The right price axis; the library listens on its top canvas.
  const axis = container.querySelector(
    'tr:first-child > td:nth-child(3) canvas:last-child',
  );
  if (!axis) throw new Error('no price axis');
  return { axis, onAutoScaleChange };
}

/** One click as a browser sends it: lightweight-charts reacts on `mouseup`, after `pointerup`. */
function click(target: Element): void {
  target.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
  target.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
  target.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
  target.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
}

describe('TradeChartCore auto scale reports', () => {
  it('reports auto scale on right after a double-click resets the price scale', async () => {
    const { axis, onAutoScaleChange } = await setUp();
    click(axis);
    axis.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    click(axis);
    axis.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    axis.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(onAutoScaleChange).toHaveBeenCalledExactlyOnceWith(true);
  });

  it('reports a reset that comes without a dblclick event within a frame', async () => {
    const { axis, onAutoScaleChange } = await setUp();
    // A double tap: the library resets on the second release and cancels the dblclick.
    click(axis);
    click(axis);
    expect(onAutoScaleChange).not.toHaveBeenCalled();
    await nextFrame();
    expect(onAutoScaleChange).toHaveBeenCalledExactlyOnceWith(true);
  });
});
