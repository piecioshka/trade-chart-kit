// @vitest-environment jsdom
import { fromPartial } from '@total-typescript/shoehorn';
import type {
  IChartApi,
  IPaneApi,
  IPriceLine,
  ISeriesApi,
  ISeriesPrimitive,
  MouseEventParams,
  SeriesAttachedParameter,
  SeriesType,
  Time,
} from 'lightweight-charts';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AlertsFeature } from '../alerts/alertsFeature';
import { UserPriceAlerts } from '../alerts/plugin/user-price-alerts';
import { pointerLists } from '../core/coreChart';
import { listenDom } from '../core/domEvents';
import {
  HandlerList,
  PRIMITIVE_RANK,
  PrimitiveRegistry,
} from '../core/extensions';
import type { PointerHit } from '../core/types';
import { CHART_PALETTES } from '../palette';
import { DEFAULT_DISPLAY, type Candle, type ChartDisplay } from '../types';
import { DrawingsFeature } from './drawingsFeature';
import { DrawingsPrimitive } from './DrawingsPrimitive';

const BAR = 3600;
const PANE_HEIGHT = 380;
const PANE_WIDTH = 800;
/** Ten pixels per bar, from bar 0 at x 0. */
const BAR_PX = 10;
/** Price 0 at y 300, one pixel per price unit, up is higher. */
const ZERO_Y = 300;
/** The one alert, whose line is at y 100. */
const ALERT_PRICE = 200;
const LINE_Y = ZERO_Y - ALERT_PRICE;

const candles: Candle[] = Array.from({ length: 50 }, (_, index) => ({
  time: index * BAR,
  open: 100,
  high: 110,
  low: 90,
  close: 105,
  volume: 1,
}));

const at = (bar: number, price: number) => ({ time: bar * BAR, price });
const px = (bar: number, price: number) => ({
  x: bar * BAR_PX,
  y: ZERO_Y - price,
});

interface ScrollOptions {
  handleScroll: boolean;
  handleScale: boolean;
}

/** A chart with linear bars and prices and the calls both the alerts and the drawings make. */
function fakeChart(element: HTMLElement) {
  const options: ScrollOptions = { handleScroll: true, handleScale: true };
  const timeScale = {
    logicalToCoordinate: (logical: number) => logical * BAR_PX,
    coordinateToLogical: (x: number) => Math.floor(x / BAR_PX),
    width: () => PANE_WIDTH,
    height: () => 20,
  };
  const chart = fromPartial<IChartApi>({
    chartElement: () => element,
    timeScale: () => timeScale,
    options: () => ({ ...options, localization: {} }),
    applyOptions: (patch: Partial<ScrollOptions>) => {
      Object.assign(options, patch);
    },
    paneSize: () => ({ width: PANE_WIDTH, height: PANE_HEIGHT }),
    panes: () => [fromPartial<IPaneApi<Time>>({})],
  });
  const series = fromPartial<ISeriesApi<SeriesType>>({
    priceToCoordinate: (price: number) => ZERO_Y - price,
    coordinateToPrice: (y: number) => ZERO_Y - y,
    priceFormatter: () => ({ format: (price: number) => String(price) }),
    priceScale: () => ({ width: () => 50 }),
    createPriceLine: () => fromPartial<IPriceLine>({ applyOptions: vi.fn() }),
    removePriceLine: vi.fn(),
  });
  return { chart, series, options };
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
  // jsdom keeps no hover state; keys go to the chart under the pointer.
  vi.spyOn(container, 'matches').mockReturnValue(true);
  return { container, element };
}

const chartEvents = () => ({
  onAlertPlus: vi.fn(),
  onAlertRemove: vi.fn(),
  onAlertMove: vi.fn(),
  onAlertSelect: vi.fn(),
  onAlertEdit: vi.fn(),
  onAlertAdd: vi.fn(),
  onDrawingAdd: vi.fn(),
  onDrawingSelect: vi.fn(),
  onDrawingEdit: vi.fn(),
  onDrawingMove: vi.fn(),
  onPendingChange: vi.fn(),
});

const priceAt = (x: number, y: number) =>
  x < 0 || y < 0 || x > PANE_WIDTH || y >= PANE_HEIGHT ? null : ZERO_Y - y;

/** The chart's lists, the host's switches and what the core hands the features. */
interface Env {
  container: HTMLElement;
  fake: ReturnType<typeof fakeChart>;
  pointer: ReturnType<typeof pointerLists>;
  key: HandlerList<[KeyboardEvent], boolean | void>;
  crosshair: HandlerList<[MouseEventParams]>;
  events: ReturnType<typeof chartEvents>;
  display: ChartDisplay;
  release(): void;
  primitive: DrawingsPrimitive | null;
}

function attachTo(fake: ReturnType<typeof fakeChart>) {
  return (item: ISeriesPrimitive<Time>) => {
    item.attached?.(
      fromPartial<SeriesAttachedParameter<Time>>({
        chart: fake.chart,
        series: fake.series,
        requestUpdate: () => undefined,
      }),
    );
    return () => item.detached?.();
  };
}

function extensionsOf(env: Env) {
  return {
    chart: env.fake.chart,
    container: env.container,
    attachPrimitive: attachTo(env.fake),
    candles: () => candles,
    onCandles: () => () => undefined,
    onPointer: (
      type: keyof Env['pointer'],
      handler: (hit: PointerHit) => boolean | void,
    ) => env.pointer[type].add(handler),
    onKey: (handler: (event: KeyboardEvent) => boolean | void) =>
      env.key.add(handler),
    onCrosshairMove: (handler: (param: MouseEventParams) => void) =>
      env.crosshair.add(handler),
    priceAt,
    timeAt: (x: number) => Math.round(x / BAR_PX) * BAR,
    priceSeries: () => env.fake.series,
    releaseInput: () => env.release(),
  };
}

/** What attaches a feature's primitive at its rank, as `TradeChartCore` wires it. */
type RankedAttach = (
  rank: number,
) => (item: ISeriesPrimitive<Time>) => () => void;

/**
 * Both features wired to each other and created in the core's order: alerts first. With
 * `ranked`, each feature attaches at its rank, as in the core.
 */
function createFeatures(env: Env, ranked?: RankedAttach) {
  const extensions = extensionsOf(env);
  const withRank = (rank: number) =>
    ranked ? { ...extensions, attachPrimitive: ranked(rank) } : extensions;
  let drawings: DrawingsFeature | null = null;
  const alerts = new AlertsFeature({
    extensions: withRank(PRIMITIVE_RANK.priceAlerts),
    events: () => env.events,
    state: () => ({
      palette: CHART_PALETTES.dark,
      display: env.display,
      precision: 2,
      paneHeight: PANE_HEIGHT,
      paneWidth: PANE_WIDTH,
    }),
    inputAllowed: () => drawings?.alertInput() ?? true,
    createPlugin: (options) => new UserPriceAlerts(options),
  });
  drawings = new DrawingsFeature({
    extensions: withRank(PRIMITIVE_RANK.drawings),
    events: () => env.events,
    state: () => ({
      barSeconds: BAR,
      skipWeekends: false,
      paneHeight: PANE_HEIGHT,
      paneWidth: PANE_WIDTH,
      magnet: env.display.drawingMagnet,
      measureBars: '{count} bars',
    }),
    alertInputChanged: () => alerts.refresh(),
    createPrimitive: () => {
      env.primitive = new DrawingsPrimitive();
      return env.primitive;
    },
  });
  return { alerts, drawings };
}

const listeners: { stop(): void }[] = [];

/** The core's DOM listeners with its lock, as `TradeChartCore.lockInput` sets it. */
function listenLikeCore(env: Env) {
  const listener = listenDom({
    container: env.container,
    pointer: env.pointer,
    key: env.key,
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
      env.fake.chart.applyOptions({
        handleScroll: !locked,
        handleScale: !locked,
      }),
    pointerLeft: () => undefined,
    scaleInput: () => undefined,
  });
  listeners.push(listener);
  env.release = listener.release;
}

/** Host handlers registered after the features', as the host adds its own. */
function hostHandlers(env: Env) {
  const host = { down: vi.fn(), click: vi.fn(), key: vi.fn() };
  env.pointer.down.add(host.down);
  env.pointer.click.add(host.click);
  env.key.add(host.key);
  return host;
}

/** Dispatches the mouse on the chart element and keys on the document. */
function inputs(element: HTMLElement) {
  const fire = (
    type: string,
    x: number,
    y: number,
    init: MouseEventInit = {},
  ) =>
    element.dispatchEvent(
      new MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        clientX: x,
        clientY: y,
        ...init,
      }),
    );
  const click = (x: number, y: number, init: MouseEventInit = {}) => {
    fire('pointerdown', x, y, { button: 0, ...init });
    fire('pointerup', x, y, init);
    fire('click', x, y, init);
  };
  const shiftClick = (x: number, y: number) => click(x, y, { shiftKey: true });
  const escape = () =>
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  return { fire, click, shiftClick, escape };
}

function setup() {
  const { container, element } = mount();
  const env: Env = {
    container,
    fake: fakeChart(element),
    pointer: pointerLists(),
    key: new HandlerList(),
    crosshair: new HandlerList(),
    events: chartEvents(),
    display: { ...DEFAULT_DISPLAY },
    release: () => undefined,
    primitive: null,
  };
  const { alerts, drawings } = createFeatures(env);
  const host = hostHandlers(env);
  listenLikeCore(env);
  alerts.sync(true);
  alerts.setAlerts([{ id: 'a', price: ALERT_PRICE }]);
  drawings.sync(true);
  const crosshairAt = (x: number, y: number) =>
    env.crosshair.emit(
      fromPartial<MouseEventParams>({
        point: { x, y },
        paneIndex: 0,
        sourceEvent: fromPartial({ metaKey: false, ctrlKey: false }),
      }),
    );
  const preview = () => env.primitive?.current().preview ?? null;
  /** Untouched: no alert event of any kind. */
  const alertUntouched = () => {
    const { onAlertMove, onAlertSelect, onAlertEdit, onAlertPlus } = env.events;
    [onAlertMove, onAlertSelect, onAlertEdit, onAlertPlus].forEach((spy) =>
      expect(spy).not.toHaveBeenCalled(),
    );
  };
  return {
    env,
    alerts,
    drawings,
    host,
    events: env.events,
    options: env.fake.options,
    measure: () => container.dataset.measure,
    crosshairAt,
    preview,
    alertUntouched,
    ...inputs(element),
  };
}

beforeEach(() => {
  // jsdom draws nothing; the alerts plugin only builds the icon paths.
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
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('the measurement', () => {
  describe('shift click starts a measure, a plain click fixes it, the next clears it', () => {
    /** A measurement from bar 10 at 150, its end fixed at bar 25 at 160. */
    const fixedMeasure = (ctx: ReturnType<typeof setup>) => {
      ctx.shiftClick(px(10, 150).x, px(10, 150).y);
      expect(ctx.measure()).toBe('following');
      ctx.crosshairAt(px(20, 170).x, px(20, 170).y);
      expect(ctx.preview()).toMatchObject({
        kind: 'measure',
        points: [at(10, 150), at(20, 170)],
      });
      ctx.click(px(25, 160).x, px(25, 160).y);
      expect(ctx.measure()).toBe('fixed');
    };

    it('follows the pointer until the plain click fixes its end', () => {
      const ctx = setup();
      expect(ctx.measure()).toBeUndefined();
      fixedMeasure(ctx);
      expect(ctx.preview()?.points).toEqual([at(10, 150), at(25, 160)]);
      // A fixed end no longer follows the pointer.
      ctx.crosshairAt(px(30, 120).x, px(30, 120).y);
      expect(ctx.preview()?.points).toEqual([at(10, 150), at(25, 160)]);
      // The measurement's own clicks select nothing and reach no host handler.
      expect(ctx.host.click).not.toHaveBeenCalled();
      expect(ctx.events.onDrawingSelect).not.toHaveBeenCalled();
    });

    it('goes on the next click, which then selects as usual', () => {
      const ctx = setup();
      fixedMeasure(ctx);
      ctx.click(px(30, 120).x, px(30, 120).y);
      expect(ctx.measure()).toBeUndefined();
      expect(ctx.preview()).toBeNull();
      expect(ctx.events.onDrawingSelect).toHaveBeenCalledWith(null);
      expect(ctx.host.click).toHaveBeenCalledTimes(1);
    });
  });

  it('a plain click on an alert line fixes a following measure and does not touch the alert', () => {
    const { measure, shiftClick, click, fire, options, alertUntouched } =
      setup();
    // Started on the line: Shift is never the alert's.
    shiftClick(100, LINE_Y);
    expect(measure()).toBe('following');
    click(200, LINE_Y + 80);
    expect(measure()).toBe('fixed');
    // Started off the line, ended on it.
    shiftClick(100, LINE_Y + 80);
    fire('pointerdown', 200, LINE_Y, { button: 0 });
    expect(options).toEqual({ handleScroll: true, handleScale: true });
    fire('pointerup', 200, LINE_Y);
    fire('click', 200, LINE_Y);
    expect(measure()).toBe('fixed');
    alertUntouched();
  });

  it('Esc clears the measure and cancels pending points', () => {
    const { drawings, measure, shiftClick, click, escape, preview, host } =
      setup();
    shiftClick(100, 150);
    escape();
    expect(measure()).toBeUndefined();
    expect(preview()).toBeNull();
    drawings.setTool('trend');
    click(px(10, 150).x, px(10, 150).y);
    expect(preview()).not.toBeNull();
    escape();
    expect(preview()).toBeNull();
    // The host still sees Esc (to go back to the cursor, say).
    expect(host.key).toHaveBeenCalled();
  });

  it('a tool change and new bars clear it', () => {
    const { drawings, measure, shiftClick, click } = setup();
    shiftClick(100, 150);
    drawings.setTool('trend');
    expect(measure()).toBeUndefined();
    drawings.setTool('cursor');
    shiftClick(100, 150);
    click(200, 150);
    drawings.clearMeasure();
    expect(measure()).toBeUndefined();
    shiftClick(100, 150);
    drawings.sync(false);
    expect(measure()).toBeUndefined();
  });
});

describe('Esc', () => {
  it('reports the dropped points', () => {
    const { drawings, click, escape, events } = setup();
    drawings.setTool('trend');
    click(px(10, 150).x, px(10, 150).y);
    escape();
    expect(events.onPendingChange.mock.calls).toEqual([[1], [0]]);
  });
});

describe('drawing tools on an alert line', () => {
  it('a drawing tool click on an alert line places a point and leaves the alert', () => {
    const { drawings, fire, events, options, alertUntouched } = setup();
    drawings.setTool('hline');
    fire('pointerdown', 100, LINE_Y, { button: 0 });
    expect(options).toEqual({ handleScroll: true, handleScale: true });
    fire('pointerup', 100, LINE_Y);
    fire('click', 100, LINE_Y);
    expect(events.onDrawingAdd).toHaveBeenCalledWith('hline', [
      at(10, ALERT_PRICE),
    ]);
    alertUntouched();
  });

  it('a double-click that ends a path on an alert line ends the path and does not open the alert', () => {
    const { drawings, click, fire, events, alertUntouched } = setup();
    drawings.setTool('path');
    click(px(5, 150).x, px(5, 150).y);
    click(100, LINE_Y);
    click(100, LINE_Y + 2);
    fire('dblclick', 100, LINE_Y + 2);
    expect(events.onDrawingAdd).toHaveBeenCalledWith('path', [
      at(5, 150),
      at(10, ALERT_PRICE),
    ]);
    alertUntouched();
  });
});

describe('the alert tool', () => {
  it('alert tool click emits onAlertAdd with the price under the pointer, no magnet', () => {
    const { env, drawings, click, events, host, alertUntouched } = setup();
    env.display.drawingMagnet = true;
    drawings.setTool('alert');
    click(px(10, 108).x, px(10, 108).y);
    expect(events.onAlertAdd).toHaveBeenCalledWith(108);
    // On a line it adds one too, instead of grabbing the line.
    click(100, LINE_Y);
    expect(events.onAlertAdd).toHaveBeenLastCalledWith(ALERT_PRICE);
    // Off the main pane nothing.
    click(100, PANE_HEIGHT + 5);
    expect(events.onAlertAdd).toHaveBeenCalledTimes(2);
    expect(events.onDrawingAdd).not.toHaveBeenCalled();
    expect(host.click).toHaveBeenCalledTimes(1);
    alertUntouched();
  });
});

describe('alert lines with the cursor', () => {
  /** A press on the line, a move by 50 px and the release. */
  const dragLine = (ctx: ReturnType<typeof setup>) => {
    ctx.fire('pointerdown', 100, LINE_Y, { button: 0 });
    const locked = { ...ctx.options };
    ctx.fire('pointermove', 100, LINE_Y + 50);
    ctx.fire('pointerup', 100, LINE_Y + 50);
    return locked;
  };

  it('with the cursor and no measure a press on an alert line drags the alert', () => {
    const ctx = setup();
    expect(dragLine(ctx)).toEqual({ handleScroll: false, handleScale: false });
    expect(ctx.events.onAlertMove).toHaveBeenCalledWith('a', ALERT_PRICE - 50);
    expect(ctx.host.down).not.toHaveBeenCalled();
    // A fixed measurement leaves the lines their presses.
    ctx.shiftClick(100, 150);
    ctx.click(200, 150);
    dragLine(ctx);
    expect(ctx.events.onAlertMove).toHaveBeenCalledTimes(2);
  });

  it('a drawing tool keeps the lines from presses until the cursor is back', () => {
    const ctx = setup();
    ctx.drawings.setTool('trend');
    expect(dragLine(ctx)).toEqual({ handleScroll: true, handleScale: true });
    ctx.drawings.setTool('cursor');
    dragLine(ctx);
    expect(ctx.events.onAlertMove).toHaveBeenCalledTimes(1);
  });

  it('with the drawings off the lines take presses whatever the tool', () => {
    const ctx = setup();
    ctx.drawings.setTool('trend');
    ctx.drawings.sync(false);
    dragLine(ctx);
    expect(ctx.events.onAlertMove).toHaveBeenCalledTimes(1);
  });

  it('display.alertInput off still keeps the lines from presses', () => {
    const ctx = setup();
    ctx.env.display.alertInput = false;
    ctx.alerts.refresh();
    expect(dragLine(ctx)).toEqual({ handleScroll: true, handleScale: true });
    expect(ctx.events.onAlertMove).not.toHaveBeenCalled();
  });
});

describe('cancelInteraction', () => {
  it('clears a following measure, and the lines take presses again', () => {
    const ctx = setup();
    ctx.shiftClick(100, 150);
    expect(ctx.measure()).toBe('following');
    ctx.drawings.cancelInteraction();
    expect(ctx.measure()).toBeUndefined();
    expect(ctx.preview()).toBeNull();
    ctx.fire('pointerdown', 100, LINE_Y, { button: 0 });
    expect(ctx.options).toEqual({ handleScroll: false, handleScale: false });
    ctx.fire('pointermove', 100, LINE_Y + 50);
    ctx.fire('pointerup', 100, LINE_Y + 50);
    expect(ctx.events.onAlertMove).toHaveBeenCalledWith('a', ALERT_PRICE - 50);
  });

  it('clears a fixed measure', () => {
    const ctx = setup();
    ctx.shiftClick(100, 150);
    ctx.click(200, 150);
    expect(ctx.measure()).toBe('fixed');
    ctx.drawings.cancelInteraction();
    expect(ctx.measure()).toBeUndefined();
    expect(ctx.preview()).toBeNull();
  });

  it('reports dropped points once, and nothing with none pending', () => {
    const ctx = setup();
    ctx.drawings.cancelInteraction();
    expect(ctx.events.onPendingChange).not.toHaveBeenCalled();
    ctx.drawings.setTool('trend');
    ctx.click(px(10, 150).x, px(10, 150).y);
    ctx.drawings.cancelInteraction();
    expect(ctx.preview()).toBeNull();
    expect(ctx.events.onPendingChange.mock.calls).toEqual([[1], [0]]);
  });
});

describe('clearMeasure', () => {
  it('removes the measure, and the lines take presses again', () => {
    const ctx = setup();
    ctx.shiftClick(100, 150);
    expect(ctx.measure()).toBe('following');
    ctx.drawings.clearMeasure();
    expect(ctx.measure()).toBeUndefined();
    expect(ctx.preview()).toBeNull();
    ctx.fire('pointerdown', 100, LINE_Y, { button: 0 });
    expect(ctx.options).toEqual({ handleScroll: false, handleScale: false });
  });

  it('keeps two pending points and reports nothing', () => {
    const ctx = setup();
    ctx.drawings.setTool('path');
    ctx.click(px(10, 150).x, px(10, 150).y);
    ctx.click(px(20, 160).x, px(20, 160).y);
    expect(ctx.events.onPendingChange.mock.calls).toEqual([[1], [2]]);
    ctx.drawings.clearMeasure();
    expect(ctx.events.onPendingChange.mock.calls).toEqual([[1], [2]]);
    expect(ctx.preview()?.points).toHaveLength(2);
    ctx.drawings.finishPending();
    expect(ctx.events.onDrawingAdd).toHaveBeenCalledWith('path', [
      at(10, 150),
      at(20, 160),
    ]);
  });
});

describe('primitive order', () => {
  /** The features on a registry whose series lists what is attached, bottom first. */
  function ranked() {
    const { container, element } = mount();
    const env: Env = {
      container,
      fake: fakeChart(element),
      pointer: pointerLists(),
      key: new HandlerList(),
      crosshair: new HandlerList(),
      events: chartEvents(),
      display: { ...DEFAULT_DISPLAY },
      release: () => undefined,
      primitive: null,
    };
    const attach = attachTo(env.fake);
    const order: ISeriesPrimitive<Time>[] = [];
    const detachers = new Map<ISeriesPrimitive<Time>, () => void>();
    const registry = new PrimitiveRegistry();
    registry.moveTo({
      attachPrimitive: (item) => {
        order.push(item);
        detachers.set(item, attach(item));
      },
      detachPrimitive: (item) => {
        order.splice(order.indexOf(item), 1);
        detachers.get(item)?.();
      },
    });
    const features = createFeatures(
      env,
      (rank) => (item) => registry.attach(item, rank),
    );
    const names = () =>
      order.map((item) =>
        item instanceof DrawingsPrimitive ? 'drawings' : 'alerts',
      );
    return { ...features, names };
  }

  it('keeps alerts under the drawings whichever goes on first', () => {
    const atSetUp = ranked();
    atSetUp.alerts.sync(true);
    atSetUp.drawings.sync(true);
    const later = ranked();
    later.drawings.sync(true);
    later.alerts.sync(true);
    expect(atSetUp.names()).toEqual(['alerts', 'drawings']);
    expect(later.names()).toEqual(atSetUp.names());
  });
});

describe('ownership in the middle of a gesture', () => {
  it('a tool switch while an alert line is held ends its drag without a move', () => {
    const ctx = setup();
    ctx.fire('pointerdown', 100, LINE_Y, { button: 0 });
    ctx.fire('pointermove', 100, LINE_Y + 50);
    expect(ctx.options).toEqual({ handleScroll: false, handleScale: false });
    ctx.drawings.setTool('trend');
    expect(ctx.options).toEqual({ handleScroll: true, handleScale: true });
    ctx.fire('pointerup', 100, LINE_Y + 50);
    expect(ctx.events.onAlertMove).not.toHaveBeenCalled();
  });

  it('a following measure fixed on the "+" spot adds no alert', () => {
    const plusX = 790;
    const ctx = setup();
    ctx.shiftClick(100, 150);
    ctx.click(plusX, 200);
    expect(ctx.measure()).toBe('fixed');
    expect(ctx.events.onAlertPlus).not.toHaveBeenCalled();
    // With nothing following, the same spot is the "+".
    ctx.click(100, 150);
    ctx.click(plusX, 200);
    expect(ctx.events.onAlertPlus).toHaveBeenCalledTimes(1);
  });
});
