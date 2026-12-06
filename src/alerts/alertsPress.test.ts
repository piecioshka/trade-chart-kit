// @vitest-environment jsdom
import type { IChartApi, ISeriesApi, SeriesType } from 'lightweight-charts';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { pointerLists } from '../core/coreChart';
import { listenDom } from '../core/domEvents';
import { HandlerList } from '../core/extensions';
import type { PointerHit } from '../core/types';
import { CHART_PALETTES } from '../palette';
import { DEFAULT_DISPLAY } from '../types';
import { AlertsFeature } from './alertsFeature';
import { UserPriceAlerts } from './plugin/user-price-alerts';

const LINE_Y = 100;

interface ScrollOptions {
  handleScroll: boolean;
  handleScale: boolean;
}

/** A chart that keeps what `applyOptions` sets, with the few calls the plugin makes. */
function fakeChart(element: HTMLElement) {
  const options: ScrollOptions = { handleScroll: true, handleScale: true };
  const chart = {
    chartElement: () => element,
    options: () => ({ ...options }),
    applyOptions: (patch: Partial<ScrollOptions>) => {
      Object.assign(options, patch);
    },
    timeScale: () => ({ height: () => 20, width: () => 800 }),
  };
  const series = {
    priceScale: () => ({ width: () => 50 }),
    priceToCoordinate: () => LINE_Y,
    coordinateToPrice: (y: number) => y,
  };
  return { chart, series, options };
}

function pointerEvent(type: string, init: PointerEventInit = {}): Event {
  return new MouseEvent(type, { bubbles: true, cancelable: true, ...init });
}

function mount() {
  const container = document.createElement('div');
  const element = document.createElement('div');
  container.append(element);
  document.body.append(container);
  Object.defineProperty(element, 'clientWidth', { value: 850 });
  Object.defineProperty(element, 'clientHeight', { value: 400 });
  element.getBoundingClientRect = () => new DOMRect(0, 0, 850, 400);
  element.setPointerCapture = vi.fn();
  element.releasePointerCapture = vi.fn();
  element.hasPointerCapture = () => false;
  return { container, element };
}

function createFeature(
  pointer: ReturnType<typeof pointerLists>,
  chart: ReturnType<typeof fakeChart>,
) {
  const feature = new AlertsFeature({
    extensions: {
      // The fake carries only the calls the plugin makes, hence the casts.
      attachPrimitive: (primitive) => {
        primitive.attached?.({
          chart: chart.chart as unknown as IChartApi,
          series: chart.series as unknown as ISeriesApi<SeriesType>,
          requestUpdate: () => undefined,
        } as never);
        return () => undefined;
      },
      onPointer: (type, handler) => pointer[type].add(handler),
      timeAt: () => null,
      candles: () => [],
    },
    events: () => ({}),
    state: () => ({
      palette: CHART_PALETTES.dark,
      display: DEFAULT_DISPLAY,
      precision: 2,
      paneHeight: 380,
      paneWidth: 800,
    }),
    createPlugin: (pluginOptions) => new UserPriceAlerts(pluginOptions),
  });
  feature.sync(true);
  feature.setAlerts([{ id: 'a', price: 1 }]);
}

function setup() {
  const { container, element } = mount();
  const fake = fakeChart(element);
  const pointer = pointerLists();
  const app = vi.fn();
  createFeature(pointer, fake);
  pointer.down.add(app);
  // The core's lock, as `TradeChartCore.lockInput` sets it.
  const stop = listenDom({
    container,
    pointer,
    key: new HandlerList(),
    wheel: new HandlerList(),
    hit: (event): PointerHit => ({
      x: event.clientX,
      y: event.clientY,
      time: null,
      price: null,
      event,
    }),
    coreWheel: () => undefined,
    lockInput: (locked) =>
      fake.chart.applyOptions({ handleScroll: !locked, handleScale: !locked }),
    pointerLeft: () => undefined,
    pointerUp: () => undefined,
  });
  const press = (clientX: number, button = 0) =>
    element.dispatchEvent(
      pointerEvent('pointerdown', { clientX, clientY: LINE_Y, button }),
    );
  const release = () =>
    element.dispatchEvent(
      pointerEvent('pointerup', { clientX: 10, clientY: LINE_Y }),
    );
  return { options: fake.options, app, press, release, stop };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('a press on an alert line', () => {
  it('enables pan and scale again after a plain release', () => {
    const { options, app, press, release, stop } = setup();
    press(10);
    expect(options).toEqual({ handleScroll: false, handleScale: false });
    release();
    expect(options).toEqual({ handleScroll: true, handleScale: true });
    expect(app).not.toHaveBeenCalled();
    stop.stop();
  });

  it('enables pan and scale again after a lost focus and a release', () => {
    const { options, press, release, stop } = setup();
    press(10);
    window.dispatchEvent(new Event('blur'));
    expect(options).toEqual({ handleScroll: true, handleScale: true });
    release();
    expect(options).toEqual({ handleScroll: true, handleScale: true });
    stop.stop();
  });

  it('is left to later handlers for a right press or over the price scale', () => {
    const { app, press, stop } = setup();
    press(10, 2);
    press(830);
    expect(app).toHaveBeenCalledTimes(2);
    stop.stop();
  });
});
