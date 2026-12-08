// @vitest-environment jsdom
import { fromPartial } from '@total-typescript/shoehorn';
import type {
  IChartApi,
  IPaneApi,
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
import { DEFAULT_DISPLAY, type ChartDisplay } from '../types';
import { AlertsFeature } from './alertsFeature';
import {
  averageWidthPerCharacter,
  centreLabelInlinePadding,
  removeButtonWidth,
} from './plugin/constants';
import { UserAlertPricePaneView } from './plugin/pane-view';
import { UserPriceAlerts } from './plugin/user-price-alerts';

const LINE_Y = 100;
/** Height of the main pane by default: the time scale takes the 20 px below it. */
const PANE_HEIGHT = 380;

/** Where the main pane ends and where the one alert line is drawn, in chart pixels. */
interface Layout {
  paneHeight: number;
  lineY: number;
  /** Panes on the chart, the main one included; one by default. */
  panes?: number;
}

const DEFAULT_LAYOUT: Layout = { paneHeight: PANE_HEIGHT, lineY: LINE_Y };

interface ScrollOptions {
  handleScroll: boolean;
  handleScale: boolean;
}

/** A chart that keeps what `applyOptions` sets, with the few calls the plugin makes. */
function fakeChart(element: HTMLElement, layout: Layout) {
  const options: ScrollOptions = { handleScroll: true, handleScale: true };
  const chart = fromPartial<IChartApi>({
    chartElement: () => element,
    options: () => ({ ...options }),
    applyOptions: (patch: Partial<ScrollOptions>) => {
      Object.assign(options, patch);
    },
    timeScale: () => ({ height: () => 20, width: () => 800 }),
    paneSize: () => ({ width: 800, height: layout.paneHeight }),
    panes: () =>
      Array.from({ length: layout.panes ?? 1 }, () =>
        fromPartial<IPaneApi<Time>>({}),
      ),
  });
  const series = fromPartial<ISeriesApi<SeriesType>>({
    priceScale: () => ({ width: () => 50 }),
    priceToCoordinate: () => layout.lineY,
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

interface FeatureHost {
  display(): ChartDisplay;
  /** Ends a held press early, as `ChartExtensions.releaseInput` does. */
  releaseInput(): void;
}

function createFeature(
  pointer: ReturnType<typeof pointerLists>,
  chart: ReturnType<typeof fakeChart>,
  events: TradeChartEvents,
  host: FeatureHost,
  paneHeight: number,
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
      releaseInput: () => host.releaseInput(),
    },
    events: () => events,
    state: () => ({
      palette: CHART_PALETTES.dark,
      display: host.display(),
      precision: 2,
      paneHeight,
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
    feature,
    // Draws a frame, which is when the plugin decides what the pointer is on.
    frame: () => plugin?.updateAllViews(),
    cursor: () => plugin?.hitTest()?.cursorStyle ?? null,
  };
}

/** Dispatches the pointer events of a mouse on the chart element. */
function inputs(element: HTMLElement, frame: () => void) {
  const press = (
    clientX: number,
    button = 0,
    clientY = LINE_Y,
    modifiers: PointerEventInit = {},
  ) =>
    element.dispatchEvent(
      pointerEvent('pointerdown', { clientX, clientY, button, ...modifiers }),
    );
  const release = (clientX = 10, clientY = LINE_Y) =>
    element.dispatchEvent(pointerEvent('pointerup', { clientX, clientY }));
  const click = (
    clientX = 10,
    clientY = LINE_Y,
    modifiers: PointerEventInit = {},
  ) =>
    element.dispatchEvent(
      pointerEvent('click', { clientX, clientY, ...modifiers }),
    );
  const dblclick = (
    clientX = 10,
    clientY = LINE_Y,
    modifiers: PointerEventInit = {},
  ) =>
    element.dispatchEvent(
      pointerEvent('dblclick', { clientX, clientY, ...modifiers }),
    );
  const hover = (clientX: number, clientY: number) => {
    element.dispatchEvent(pointerEvent('pointermove', { clientX, clientY }));
    element.dispatchEvent(pointerEvent('mousemove', { clientX, clientY }));
    frame();
  };
  return { press, release, click, dblclick, hover };
}

/** The DOM listeners of every chart a test set up, stopped after it. */
const listeners: { stop(): void }[] = [];

/** Host handlers registered after the alerts, as the host app adds its own. */
function hostHandlers(pointer: ReturnType<typeof pointerLists>) {
  const handlers = {
    app: vi.fn(),
    appUp: vi.fn(),
    appClick: vi.fn(),
    appDblclick: vi.fn(),
  };
  pointer.down.add(handlers.app);
  pointer.up.add(handlers.appUp);
  pointer.click.add(handlers.appClick);
  pointer.dblclick.add(handlers.appDblclick);
  return handlers;
}

const alertEvents = () => ({
  onAlertPlus: vi.fn(),
  onAlertRemove: vi.fn(),
  onAlertMove: vi.fn(),
  onAlertSelect: vi.fn(),
  onAlertEdit: vi.fn(),
});

/** The core's DOM listeners with its lock, as `TradeChartCore.lockInput` sets it. */
function listenLikeCore(
  container: HTMLElement,
  pointer: ReturnType<typeof pointerLists>,
  chart: IChartApi,
) {
  const listener = listenDom({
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
      chart.applyOptions({ handleScroll: !locked, handleScale: !locked }),
    pointerLeft: () => undefined,
    scaleInput: () => undefined,
  });
  listeners.push(listener);
  return listener;
}

function setup(
  initial: Partial<ChartDisplay> = {},
  layout: Layout = DEFAULT_LAYOUT,
) {
  const { container, element } = mount();
  const fake = fakeChart(element, layout);
  const pointer = pointerLists();
  const events = alertEvents();
  let display: ChartDisplay = { ...DEFAULT_DISPLAY, ...initial };
  let releaseInput = (): void => undefined;
  const { feature, frame, cursor } = createFeature(
    pointer,
    fake,
    events,
    {
      display: () => display,
      releaseInput: () => releaseInput(),
    },
    layout.paneHeight,
  );
  const handlers = hostHandlers(pointer);
  const stop = listenLikeCore(container, pointer, fake.chart);
  releaseInput = stop.release;
  return {
    options: fake.options,
    ...handlers,
    events,
    feature,
    cursor,
    /** Changes the display the way `TradeChartCore.setDisplay` does. */
    setDisplay: (patch: Partial<ChartDisplay>) => {
      display = { ...display, ...patch };
      feature.refresh();
    },
    ...inputs(element, frame),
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
  listeners.splice(0).forEach((listener) => listener.stop());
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

const PLUS_X = 790;
const calls = (...fns: { mock: { calls: unknown[] } }[]) =>
  fns.map((f) => f.mock.calls.length);

describe('with alert input off', () => {
  it('a press, release and click on a line reach the host and change no alert', () => {
    const { options, app, appUp, appClick, events, press, release, click } =
      setup({ alertInput: false });
    press(10);
    expect(options).toEqual({ handleScroll: true, handleScale: true });
    release(10, 150);
    click(10, 150);
    expect(calls(app, appUp, appClick)).toEqual([1, 1, 1]);
    expect(events.onAlertMove).not.toHaveBeenCalled();
    expect(events.onAlertSelect).not.toHaveBeenCalled();
  });

  it('a click where the "+" would be reaches the host and adds nothing', () => {
    const { app, appClick, events, press, release, click, hover, cursor } =
      setup({ alertInput: false });
    hover(PLUS_X, 300);
    expect(cursor()).toBeNull();
    press(PLUS_X, 0, 300);
    release(PLUS_X, 300);
    click(PLUS_X, 300);
    expect(calls(app, appClick)).toEqual([1, 1]);
    expect(events.onAlertPlus).not.toHaveBeenCalled();
  });

  it('shows no resize cursor on a line, and a double-click edits nothing', () => {
    const { appDblclick, events, hover, dblclick, cursor, feature } = setup({
      alertInput: false,
    });
    hover(10, LINE_Y);
    expect(cursor()).toBeNull();
    dblclick();
    expect(appDblclick).toHaveBeenCalledTimes(1);
    expect(events.onAlertEdit).not.toHaveBeenCalled();
    expect(feature.alertIdAt(LINE_Y)).toBe('a');
  });
});

describe('switching alert input at runtime', () => {
  it('works both ways', () => {
    const { app, events, press, release, setDisplay } = setup();
    setDisplay({ alertInput: false });
    press(10);
    release();
    expect(app).toHaveBeenCalledTimes(1);
    setDisplay({ alertInput: true });
    press(10);
    release();
    expect(app).toHaveBeenCalledTimes(1);
    expect(events.onAlertSelect).toHaveBeenCalledWith('a');
  });

  it('ends a drag in progress with pan and scale enabled again', () => {
    const { options, events, press, hover, release, setDisplay } = setup();
    press(10);
    hover(10, 150);
    expect(options).toEqual({ handleScroll: false, handleScale: false });
    setDisplay({ alertInput: false });
    expect(options).toEqual({ handleScroll: true, handleScale: true });
    release(10, 150);
    expect(options).toEqual({ handleScroll: true, handleScale: true });
    expect(events.onAlertMove).not.toHaveBeenCalled();
  });

  it('keeps the rest of a press it took, then leaves the next click to the host', () => {
    const { appUp, appClick, press, hover, release, click, setDisplay } =
      setup();
    press(10);
    hover(10, 150);
    setDisplay({ alertInput: false });
    release(10, 150);
    click(10, 150);
    expect(calls(appUp, appClick)).toEqual([0, 0]);
    click(10, 150);
    expect(appClick).toHaveBeenCalledTimes(1);
  });

  it('ignores the click of a host press when input comes back before it', () => {
    const { appClick, events, press, release, click, setDisplay } = setup({
      alertInput: false,
    });
    // The host leaves its drawing tool on the release, before the click comes.
    press(PLUS_X, 0, 300);
    release(PLUS_X, 300);
    setDisplay({ alertInput: true });
    click(PLUS_X, 300);
    setDisplay({ alertInput: false });
    press(10, 0, 300);
    release(10, 300);
    setDisplay({ alertInput: true });
    click(10, 300);
    expect(appClick).toHaveBeenCalledTimes(2);
    expect(events.onAlertPlus).not.toHaveBeenCalled();
    expect(events.onAlertSelect).not.toHaveBeenCalled();
  });
});

describe('a press with a modifier key', () => {
  const modifiers: PointerEventInit[] = [
    { shiftKey: true },
    { altKey: true },
    { ctrlKey: true },
    { metaKey: true },
  ];

  it.each(modifiers)('on a line reaches the host (%o)', (modifier) => {
    const { options, app, appUp, appClick, events, press, release, click } =
      setup();
    press(10, 0, LINE_Y, modifier);
    expect(options).toEqual({ handleScroll: true, handleScale: true });
    release();
    click(10, LINE_Y, modifier);
    expect(calls(app, appUp, appClick)).toEqual([1, 1, 1]);
    expect(events.onAlertSelect).not.toHaveBeenCalled();
  });

  it('on the "+" reaches the host and adds nothing', () => {
    const { app, appClick, events, press, release, click } = setup();
    press(PLUS_X, 0, 300, { shiftKey: true });
    release(PLUS_X, 300);
    click(PLUS_X, 300, { shiftKey: true });
    expect(calls(app, appClick)).toEqual([1, 1]);
    expect(events.onAlertPlus).not.toHaveBeenCalled();
  });

  it('as a double-click on a line reaches the host and edits nothing', () => {
    const { appDblclick, events, dblclick } = setup();
    dblclick(10, LINE_Y, { shiftKey: true });
    expect(appDblclick).toHaveBeenCalledTimes(1);
    expect(events.onAlertEdit).not.toHaveBeenCalled();
  });
});

describe('outside the main pane', () => {
  // An indicator pane from y 250 to 380 under the main pane, the time scale below it.
  const MAIN = 250;
  const offRange = { paneHeight: MAIN, lineY: 300, panes: 2 };

  it('a press, drag and click on an off-range alert in an indicator pane reach the host', () => {
    const {
      options,
      app,
      appUp,
      appClick,
      events,
      press,
      hover,
      release,
      click,
      cursor,
      feature,
    } = setup({}, offRange);
    hover(10, 300);
    expect(cursor()).toBeNull();
    press(10, 0, 300);
    expect(options).toEqual({ handleScroll: true, handleScale: true });
    hover(10, 320);
    release(10, 320);
    click(10, 320);
    expect(calls(app, appUp, appClick)).toEqual([1, 1, 1]);
    expect(events.onAlertMove).not.toHaveBeenCalled();
    expect(events.onAlertSelect).not.toHaveBeenCalledWith('a');
    // A click away from the lines clears the selection, in any pane.
    expect(events.onAlertSelect).toHaveBeenCalledWith(null);
    expect(feature.alertIdAt(300)).toBeNull();
  });

  it('a press on the time scale over an off-range alert reaches the host', () => {
    const { options, app, press, feature } = setup(
      {},
      { paneHeight: PANE_HEIGHT, lineY: 390 },
    );
    press(10, 0, 390);
    expect(options).toEqual({ handleScroll: true, handleScale: true });
    expect(app).toHaveBeenCalledTimes(1);
    expect(feature.alertIdAt(390)).toBeNull();
  });

  it('a press on the separator does not grab a line just below it', () => {
    const { app, press, feature } = setup(
      {},
      { paneHeight: MAIN, lineY: 252, panes: 2 },
    );
    press(10, 0, MAIN);
    press(10, 0, MAIN - 2);
    expect(app).toHaveBeenCalledTimes(2);
    expect(feature.alertIdAt(MAIN - 2)).toBeNull();
  });

  it('the "+" and the remove button take nothing in an indicator pane', () => {
    const { app, appClick, events, press, release, click, hover } = setup(
      {},
      offRange,
    );
    press(PLUS_X, 0, 300);
    release(PLUS_X, 300);
    click(PLUS_X, 300);
    const labelWidth =
      centreLabelInlinePadding * 2 +
      removeButtonWidth +
      'Alert 1.00'.length * averageWidthPerCharacter;
    const removeX = (800 + labelWidth - removeButtonWidth) / 2;
    hover(removeX, 300);
    click(removeX, 300);
    expect(calls(app, appClick)).toEqual([1, 2]);
    expect(events.onAlertPlus).not.toHaveBeenCalled();
    expect(events.onAlertRemove).not.toHaveBeenCalled();
  });

  it('a double-click on an off-range alert in an indicator pane edits nothing', () => {
    const { appDblclick, events, dblclick } = setup({}, offRange);
    dblclick(10, 300);
    expect(appDblclick).toHaveBeenCalledTimes(1);
    expect(events.onAlertEdit).not.toHaveBeenCalled();
  });

  it('a press on a line inside the main pane still grabs it', () => {
    const { app, events, press, release, feature } = setup(
      {},
      { paneHeight: MAIN, lineY: LINE_Y, panes: 2 },
    );
    press(10);
    release();
    expect(app).not.toHaveBeenCalled();
    expect(events.onAlertSelect).toHaveBeenCalledWith('a');
    expect(feature.alertIdAt(LINE_Y)).toBe('a');
  });

  it('a press on the resize handle of the separator reaches the host, not a line above it', () => {
    const { options, app, press, feature } = setup(
      {},
      { paneHeight: MAIN, lineY: MAIN - 1, panes: 2 },
    );
    press(10, 0, MAIN - 3);
    expect(options).toEqual({ handleScroll: true, handleScale: true });
    expect(app).toHaveBeenCalledTimes(1);
    expect(feature.alertIdAt(MAIN - 3)).toBeNull();
  });

  it('a drag from the main pane into the indicator pane stops at the bottom of the main pane', () => {
    const update = vi.spyOn(UserAlertPricePaneView.prototype, 'update');
    const layout = { paneHeight: MAIN, lineY: LINE_Y, panes: 2 };
    const { events, press, hover, release, app } = setup({}, layout);
    press(10);
    hover(10, 300);
    const drawn = update.mock.lastCall?.[0]?.alerts[0]?.y;
    expect(drawn).toBe(MAIN - 1);
    release(10, 300);
    expect(events.onAlertMove).toHaveBeenCalledWith('a', MAIN - 1);
    // The host stores the new price; the line is drawn there and can be grabbed again.
    layout.lineY = MAIN - 1;
    press(10, 0, MAIN - 5);
    expect(app).not.toHaveBeenCalled();
    release(10, MAIN - 5);
    expect(events.onAlertSelect).toHaveBeenLastCalledWith('a');
  });
});
