// @vitest-environment jsdom
import { fromPartial } from '@total-typescript/shoehorn';
import type {
  IChartApi,
  ISeriesApi,
  SeriesAttachedParameter,
  SeriesType,
  Time,
} from 'lightweight-charts';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { pointerLists } from '../core/coreChart';
import { listenDom } from '../core/domEvents';
import { HandlerList } from '../core/extensions';
import type { PointerHit, TradeChartEvents } from '../core/types';
import { CHART_PALETTES } from '../palette';
import { DEFAULT_DISPLAY } from '../types';
import { AlertsFeature } from './alertsFeature';
import {
  averageWidthPerCharacter,
  centreLabelInlinePadding,
  removeButtonWidth,
} from './plugin/constants';
import { UserPriceAlerts } from './plugin/user-price-alerts';

const LINE_Y = 100;

interface ScrollOptions {
  handleScroll: boolean;
  handleScale: boolean;
}

/** A chart that keeps what `applyOptions` sets, with the few calls the plugin makes. */
function fakeChart(element: HTMLElement) {
  const options: ScrollOptions = { handleScroll: true, handleScale: true };
  const chart = fromPartial<IChartApi>({
    chartElement: () => element,
    options: () => ({ ...options }),
    applyOptions: (patch: Partial<ScrollOptions>) => {
      Object.assign(options, patch);
    },
    timeScale: () => ({ height: () => 20, width: () => 800 }),
  });
  const series = fromPartial<ISeriesApi<SeriesType>>({
    priceScale: () => ({ width: () => 50 }),
    priceToCoordinate: () => LINE_Y,
    coordinateToPrice: (y: number) => y,
    priceFormatter: () => ({ format: (price: number) => String(price) }),
  });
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
  events: TradeChartEvents,
) {
  let plugin: UserPriceAlerts | null = null;
  const feature = new AlertsFeature({
    extensions: {
      // The fakes carry only the calls the plugin makes.
      attachPrimitive: (primitive) => {
        primitive.attached?.(
          fromPartial<SeriesAttachedParameter<Time>>({
            chart: chart.chart,
            series: chart.series,
            requestUpdate: () => undefined,
          }),
        );
        return () => undefined;
      },
      onPointer: (type, handler) => pointer[type].add(handler),
      timeAt: () => null,
      candles: () => [],
    },
    events: () => events,
    state: () => ({
      palette: CHART_PALETTES.dark,
      display: DEFAULT_DISPLAY,
      precision: 2,
      paneHeight: 380,
      paneWidth: 800,
    }),
    createPlugin: (pluginOptions) => {
      plugin = new UserPriceAlerts(pluginOptions);
      return plugin;
    },
  });
  feature.sync(true);
  feature.setAlerts([{ id: 'a', price: 1 }]);
  return {
    // Draws a frame, which is when the plugin decides what the pointer is on.
    frame: () => plugin?.updateAllViews(),
  };
}

/** Dispatches the pointer events of a mouse on the chart element. */
function inputs(element: HTMLElement, frame: () => void) {
  const press = (clientX: number, button = 0, clientY = LINE_Y) =>
    element.dispatchEvent(
      pointerEvent('pointerdown', { clientX, clientY, button }),
    );
  const release = (clientX = 10, clientY = LINE_Y) =>
    element.dispatchEvent(pointerEvent('pointerup', { clientX, clientY }));
  const click = (clientX = 10, clientY = LINE_Y) =>
    element.dispatchEvent(pointerEvent('click', { clientX, clientY }));
  const hover = (clientX: number, clientY: number) => {
    element.dispatchEvent(pointerEvent('pointermove', { clientX, clientY }));
    element.dispatchEvent(pointerEvent('mousemove', { clientX, clientY }));
    frame();
  };
  return { press, release, click, hover };
}

function setup() {
  const { container, element } = mount();
  const fake = fakeChart(element);
  const pointer = pointerLists();
  const app = vi.fn();
  const appUp = vi.fn();
  const appClick = vi.fn();
  const events = { onAlertPlus: vi.fn(), onAlertRemove: vi.fn() };
  const { frame } = createFeature(pointer, fake, events);
  pointer.down.add(app);
  pointer.up.add(appUp);
  pointer.click.add(appClick);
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
  const input = inputs(element, frame);
  return {
    options: fake.options,
    app,
    appUp,
    appClick,
    events,
    ...input,
    stop,
  };
}

beforeEach(() => {
  // jsdom draws nothing; the plugin only builds the icon paths.
  vi.stubGlobal(
    'Path2D',
    class {
      arc() {}
      rect() {}
      moveTo() {}
      lineTo() {}
      closePath() {}
      addPath() {}
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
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

describe('the host handlers after a press on an alert line', () => {
  it('see neither the release nor the click, then see the next plain press', () => {
    const { app, appUp, appClick, press, release, click, stop } = setup();
    press(10);
    release();
    click();
    expect([app, appUp, appClick].map((f) => f.mock.calls.length)).toEqual([
      0, 0, 0,
    ]);
    press(10, 0, 300);
    release(10, 300);
    click(10, 300);
    expect([app, appUp, appClick].map((f) => f.mock.calls.length)).toEqual([
      1, 1, 1,
    ]);
    stop.stop();
  });

  it('see a drag the same way', () => {
    const { app, appUp, appClick, press, release, click, stop } = setup();
    press(10);
    release(10, 150);
    click(10, 150);
    expect([app, appUp, appClick].map((f) => f.mock.calls.length)).toEqual([
      0, 0, 0,
    ]);
    stop.stop();
  });

  it('see a click once the press was cancelled or no click followed', () => {
    const { appClick, press, release, click, hover, stop } = setup();
    press(10);
    release();
    hover(10, 300);
    click(10, 300);
    expect(appClick).toHaveBeenCalledTimes(1);
    press(10);
    window.dispatchEvent(new Event('blur'));
    press(10, 0, 300);
    release(10, 300);
    click(10, 300);
    expect(appClick).toHaveBeenCalledTimes(2);
    stop.stop();
  });
});

describe('a press on the controls of the plugin', () => {
  const plusX = 790;
  const labelWidth = (text: string) =>
    centreLabelInlinePadding * 2 +
    removeButtonWidth +
    text.length * averageWidthPerCharacter;
  const removeX = (800 + labelWidth('Alert 1.00') - removeButtonWidth) / 2;

  it('on the "+" is the plugin\'s alone and still adds', () => {
    const { app, appUp, appClick, events, press, release, click, stop } =
      setup();
    press(plusX, 0, 300);
    release(plusX, 300);
    click(plusX, 300);
    expect([app, appUp, appClick].map((f) => f.mock.calls.length)).toEqual([
      0, 0, 0,
    ]);
    expect(events.onAlertPlus).toHaveBeenCalledTimes(1);
    stop.stop();
  });

  it("on the remove button is the plugin's alone and still removes", () => {
    const { app, appUp, appClick, events, press, release, click, hover, stop } =
      setup();
    hover(removeX, LINE_Y);
    press(removeX);
    release(removeX);
    click(removeX);
    expect([app, appUp, appClick].map((f) => f.mock.calls.length)).toEqual([
      0, 0, 0,
    ]);
    expect(events.onAlertRemove).toHaveBeenCalledWith('a');
    stop.stop();
  });
});
