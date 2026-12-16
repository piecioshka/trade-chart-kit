// @vitest-environment jsdom
import { fromPartial } from '@total-typescript/shoehorn';
import type {
  IChartApi,
  IPriceLine,
  ISeriesApi,
  ISeriesPrimitive,
  MouseEventParams,
  SeriesAttachedParameter,
  SeriesType,
  Time,
} from 'lightweight-charts';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { pointerLists } from '../core/coreChart';
import { listenDom } from '../core/domEvents';
import { HandlerList } from '../core/extensions';
import type { PointerHit } from '../core/types';
import type { Candle } from '../types';
import { DrawingsFeature } from './drawingsFeature';
import { DrawingsPrimitive } from './DrawingsPrimitive';
import { defaultStyle, type ChartDrawing, type DrawingKind } from './model';

const BAR = 3600;
const PANE_HEIGHT = 380;
const PANE_WIDTH = 800;
/** Ten pixels per bar, from bar 0 at x 0. */
const BAR_PX = 10;
/** Price 0 at y 300, one pixel per price unit, up is higher. */
const ZERO_Y = 300;

const candles: Candle[] = Array.from({ length: 50 }, (_, index) => ({
  time: index * BAR,
  open: 100,
  high: 110,
  low: 90,
  close: 105,
  volume: 1,
}));

const at = (bar: number, price: number) => ({ time: bar * BAR, price });
/** Pixels of a bar and a price. */
const px = (bar: number, price: number) => ({
  x: bar * BAR_PX,
  y: ZERO_Y - price,
});

function drawing(
  id: string,
  kind: DrawingKind,
  points: { time: number; price: number }[],
  locked = false,
): ChartDrawing {
  return { id, kind, points, style: defaultStyle(kind), text: '', locked };
}

interface ScrollOptions {
  handleScroll: boolean;
  handleScale: boolean;
}

/** A chart that maps bars and prices to pixels linearly. */
function fakeChart(element: HTMLElement) {
  const options: ScrollOptions = { handleScroll: true, handleScale: true };
  const timeScale = {
    logicalToCoordinate: (logical: number) => logical * BAR_PX,
    coordinateToLogical: (x: number) => Math.floor(x / BAR_PX),
    width: () => PANE_WIDTH,
  };
  const chart = fromPartial<IChartApi>({
    chartElement: () => element,
    timeScale: () => timeScale,
    options: () => ({ localization: {} }),
    applyOptions: (patch: Partial<ScrollOptions>) => {
      Object.assign(options, patch);
    },
  });
  const series = fromPartial<ISeriesApi<SeriesType>>({
    priceToCoordinate: (price: number) => ZERO_Y - price,
    coordinateToPrice: (y: number) => ZERO_Y - y,
    priceFormatter: () => ({ format: (price: number) => String(price) }),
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
  element.getBoundingClientRect = () => new DOMRect(0, 0, 850, 400);
  return { container, element };
}

const listeners: { stop(): void }[] = [];

const drawingEvents = () => ({
  onDrawingAdd: vi.fn(),
  onDrawingSelect: vi.fn(),
  onDrawingEdit: vi.fn(),
  onDrawingMove: vi.fn(),
  onPendingChange: vi.fn(),
});

/** What the feature reads and calls back on, with the switches a test changes. */
interface Env {
  container: HTMLElement;
  fake: ReturnType<typeof fakeChart>;
  pointer: ReturnType<typeof pointerLists>;
  crosshair: HandlerList<[MouseEventParams]>;
  key: HandlerList<[KeyboardEvent], boolean | void>;
  events: ReturnType<typeof drawingEvents>;
  magnet: boolean;
  release(): void;
  primitive: DrawingsPrimitive | null;
}

const priceAt = (x: number, y: number) =>
  x < 0 || y < 0 || x > PANE_WIDTH || y >= PANE_HEIGHT ? null : ZERO_Y - y;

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

function createFeature(env: Env): DrawingsFeature {
  const { fake, pointer, crosshair } = env;
  return new DrawingsFeature({
    extensions: {
      chart: fake.chart,
      container: env.container,
      attachPrimitive: attachTo(fake),
      candles: () => candles,
      onCandles: () => () => undefined,
      onPointer: (type, handler) => pointer[type].add(handler),
      onCrosshairMove: (handler) => crosshair.add(handler),
      onKey: (handler) => env.key.add(handler),
      priceAt,
      timeAt: (x) => Math.round(x / BAR_PX) * BAR,
      priceSeries: () => fake.series,
      releaseInput: () => env.release(),
    },
    events: () => env.events,
    state: () => ({
      barSeconds: BAR,
      skipWeekends: false,
      paneHeight: PANE_HEIGHT,
      paneWidth: PANE_WIDTH,
      magnet: env.magnet,
      measureBars: '{count} bars',
    }),
    createPrimitive: () => {
      env.primitive = new DrawingsPrimitive();
      return env.primitive;
    },
  });
}

/** Host handlers registered after the feature's, as the host adds its own. */
function hostHandlers(pointer: ReturnType<typeof pointerLists>) {
  const host = { down: vi.fn(), click: vi.fn(), dblclick: vi.fn() };
  pointer.down.add(host.down);
  pointer.click.add(host.click);
  pointer.dblclick.add(host.dblclick);
  return host;
}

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

/** Dispatches the pointer events of a mouse on the chart element and on the window. */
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
  /** A press, its release and the click, all at one point. */
  const click = (x: number, y: number, init: MouseEventInit = {}) => {
    fire('pointerdown', x, y, { button: 0, ...init });
    fire('pointerup', x, y, init);
    fire('click', x, y, init);
  };
  const windowMove = (x: number, y: number, buttons = 1) =>
    window.dispatchEvent(
      new MouseEvent('pointermove', { clientX: x, clientY: y, buttons }),
    );
  const windowUp = () => window.dispatchEvent(new MouseEvent('pointerup'));
  /** Clicks at bars and prices, one after the other. */
  const place = (...points: [number, number][]) =>
    points.forEach(([bar, price]) => click(px(bar, price).x, px(bar, price).y));
  /** The pointer, held, over a bar and a price. */
  const dragTo = (bar: number, price: number) =>
    windowMove(px(bar, price).x, px(bar, price).y);
  return { fire, click, windowMove, windowUp, place, dragTo };
}

function views(env: Env) {
  const crosshairAt = (x: number, y: number) =>
    env.crosshair.emit(
      fromPartial<MouseEventParams>({
        point: { x, y },
        paneIndex: 0,
        sourceEvent: fromPartial({ metaKey: false, ctrlKey: false }),
      }),
    );
  const shown = (): Readonly<{
    drawings: readonly ChartDrawing[];
    preview: ChartDrawing | null;
    interactive: boolean;
  }> => {
    if (!env.primitive) throw new Error('no primitive');
    return env.primitive.current();
  };
  return { crosshairAt, shown };
}

function setup(list: ChartDrawing[] = []) {
  const { container, element } = mount();
  const env: Env = {
    container,
    fake: fakeChart(element),
    pointer: pointerLists(),
    crosshair: new HandlerList(),
    key: new HandlerList(),
    events: drawingEvents(),
    magnet: false,
    release: () => undefined,
    primitive: null,
  };
  const feature = createFeature(env);
  const host = hostHandlers(env.pointer);
  listenLikeCore(env);
  feature.sync(true);
  feature.setDrawings(list);
  return {
    container,
    feature,
    events: env.events,
    host,
    options: env.fake.options,
    ...inputs(element),
    ...views(env),
    setMagnet: (on: boolean) => {
      env.magnet = on;
    },
  };
}

afterEach(() => {
  listeners.splice(0).forEach((listener) => listener.stop());
  document.body.replaceChildren();
});

describe('placing drawings', () => {
  it('trend tool: two clicks emit onDrawingAdd with both points', () => {
    const { feature, events, click, host } = setup();
    feature.setTool('trend');
    const a = px(10, 100);
    const b = px(20, 150);
    click(a.x, a.y);
    expect(events.onDrawingAdd).not.toHaveBeenCalled();
    click(b.x, b.y);
    expect(events.onDrawingAdd).toHaveBeenCalledTimes(1);
    expect(events.onDrawingAdd).toHaveBeenCalledWith('trend', [
      at(10, 100),
      at(20, 150),
    ]);
    // A drawing tool owns its clicks.
    expect(host.click).not.toHaveBeenCalled();
  });

  it('onPendingChange counts placed points and resets on tool change', () => {
    const { feature, events, click, crosshairAt, shown } = setup();
    feature.setTool('triangle');
    click(px(10, 100).x, px(10, 100).y);
    click(px(20, 120).x, px(20, 120).y);
    expect(events.onPendingChange.mock.calls).toEqual([[1], [2]]);
    crosshairAt(px(30, 100).x, px(30, 100).y);
    expect(shown().preview?.points).toEqual([
      at(10, 100),
      at(20, 120),
      at(30, 100),
    ]);
    feature.setTool('cursor');
    expect(events.onPendingChange).toHaveBeenLastCalledWith(0);
    expect(shown().preview).toBeNull();
    expect(events.onDrawingAdd).not.toHaveBeenCalled();
  });

  it('pending points go without onPendingChange when the feature goes off', () => {
    const { feature, events, place, shown } = setup();
    feature.setTool('trend');
    place([10, 100]);
    expect(shown().preview).not.toBeNull();
    feature.sync(false);
    expect(events.onPendingChange.mock.calls).toEqual([[1]]);
  });

  it('long places on one click with three points', () => {
    const { feature, events, click } = setup();
    feature.setTool('long');
    click(px(10, 100).x, px(10, 100).y);
    expect(events.onDrawingAdd).toHaveBeenCalledTimes(1);
    const [kind, points] = events.onDrawingAdd.mock.calls[0] ?? [];
    expect(kind).toBe('long');
    expect(points).toHaveLength(3);
    expect(points[0]).toEqual(at(10, 100));
  });

  describe('path ends on finishPending and on double-click', () => {
    it('on finishPending, once it has two points', () => {
      const { feature, events, place } = setup();
      feature.setTool('path');
      place([10, 100]);
      feature.finishPending();
      // One point is no path yet.
      expect(events.onDrawingAdd).not.toHaveBeenCalled();
      place([20, 120], [30, 100]);
      feature.finishPending();
      expect(events.onDrawingAdd).toHaveBeenCalledWith('path', [
        at(10, 100),
        at(20, 120),
        at(30, 100),
      ]);
      expect(events.onPendingChange).toHaveBeenLastCalledWith(0);
    });

    it('on a double-click, whose second click lands on the last point', () => {
      const { feature, events, place, click, fire, host } = setup();
      feature.setTool('path');
      place([10, 100], [20, 120]);
      click(px(20, 120).x, px(20, 120).y + 2);
      fire('dblclick', px(20, 120).x, px(20, 120).y + 2);
      expect(events.onDrawingAdd).toHaveBeenCalledTimes(1);
      expect(events.onDrawingAdd).toHaveBeenCalledWith('path', [
        at(10, 100),
        at(20, 120),
      ]);
      expect(events.onPendingChange).toHaveBeenLastCalledWith(0);
      // Only the cursor's double-click on a drawing is taken.
      expect(host.dblclick).toHaveBeenCalledTimes(1);
    });
  });

  describe('brush emits one drawing per stroke', () => {
    it('draws while the button is held and adds the stroke on release', () => {
      const { feature, events, fire, windowMove, windowUp, options, shown } =
        setup();
      feature.setTool('brush');
      fire('pointerdown', 100, 100, { button: 0 });
      expect(options).toEqual({ handleScroll: false, handleScale: false });
      windowMove(150, 120);
      windowMove(200, 100);
      expect(shown().preview?.kind).toBe('brush');
      windowUp();
      fire('pointerup', 200, 100);
      fire('click', 200, 100);
      expect(events.onDrawingAdd.mock.calls).toEqual([
        [
          'brush',
          [
            { time: 10 * BAR, price: 200 },
            { time: 15 * BAR, price: 180 },
            { time: 20 * BAR, price: 200 },
          ],
        ],
      ]);
      expect(shown().preview).toBeNull();
      expect(options).toEqual({ handleScroll: true, handleScale: true });
    });

    it('adds each stroke on its own, and none for a press that never moved', () => {
      const { feature, events, fire, windowMove, windowUp } = setup();
      feature.setTool('brush');
      fire('pointerdown', 100, 100, { button: 0 });
      windowMove(150, 120);
      windowUp();
      fire('pointerdown', 300, 100, { button: 0 });
      windowMove(350, 150);
      windowUp();
      fire('pointerdown', 400, 100, { button: 0 });
      windowUp();
      expect(events.onDrawingAdd).toHaveBeenCalledTimes(2);
    });
  });

  it('presses outside pane 0 place nothing', () => {
    const { feature, events, click, fire, windowUp, options } = setup();
    feature.setTool('hline');
    click(100, PANE_HEIGHT + 5);
    expect(events.onDrawingAdd).not.toHaveBeenCalled();
    expect(events.onPendingChange).not.toHaveBeenCalled();
    feature.setTool('brush');
    fire('pointerdown', 100, PANE_HEIGHT + 5, { button: 0 });
    expect(options).toEqual({ handleScroll: true, handleScale: true });
    windowUp();
    expect(events.onDrawingAdd).not.toHaveBeenCalled();
  });

  it('drawAtPointer adds a hline at the pointer price', () => {
    const { feature, events, fire, container } = setup();
    expect(feature.drawAtPointer('hline')).toBe(false);
    fire('pointermove', px(10, 100).x, px(10, 100).y);
    // jsdom keeps no hover state.
    vi.spyOn(container, 'matches').mockReturnValue(true);
    expect(feature.drawAtPointer('hline')).toBe(true);
    expect(events.onDrawingAdd).toHaveBeenCalledWith('hline', [at(10, 100)]);
  });
});

describe('the drawing magnet', () => {
  it('magnet snaps to OHLC within 30 px and Cmd/Ctrl flips it', () => {
    const { feature, events, click, setMagnet } = setup();
    feature.setTool('hline');
    const near = px(10, 108);
    const far = px(10, 150);
    click(near.x, near.y);
    expect(events.onDrawingAdd).toHaveBeenLastCalledWith('hline', [
      at(10, 108),
    ]);
    click(near.x, near.y, { metaKey: true });
    expect(events.onDrawingAdd).toHaveBeenLastCalledWith('hline', [
      at(10, 110),
    ]);
    setMagnet(true);
    click(near.x, near.y);
    expect(events.onDrawingAdd).toHaveBeenLastCalledWith('hline', [
      at(10, 110),
    ]);
    click(near.x, near.y, { ctrlKey: true });
    expect(events.onDrawingAdd).toHaveBeenLastCalledWith('hline', [
      at(10, 108),
    ]);
    // 40 px from the high: too far to snap.
    click(far.x, far.y);
    expect(events.onDrawingAdd).toHaveBeenLastCalledWith('hline', [
      at(10, 150),
    ]);
  });

  it('reaches 30 px from a level and not 31', () => {
    const { feature, events, click, setMagnet } = setup();
    setMagnet(true);
    feature.setTool('hline');
    click(px(10, 140).x, px(10, 140).y);
    expect(events.onDrawingAdd).toHaveBeenLastCalledWith('hline', [
      at(10, 110),
    ]);
    click(px(10, 141).x, px(10, 141).y);
    expect(events.onDrawingAdd).toHaveBeenLastCalledWith('hline', [
      at(10, 141),
    ]);
  });
});

describe('selecting and dragging with the cursor', () => {
  const trend = () => drawing('t', 'trend', [at(10, 100), at(20, 100)]);

  it('cursor click selects, empty click selects null', () => {
    const { events, click, shown } = setup([trend()]);
    expect(shown().interactive).toBe(true);
    click(px(15, 100).x, px(15, 100).y);
    expect(events.onDrawingSelect).toHaveBeenLastCalledWith('t');
    click(px(15, 200).x, px(15, 200).y);
    expect(events.onDrawingSelect).toHaveBeenLastCalledWith(null);
  });

  it('is interactive only with the cursor tool', () => {
    const { feature, shown } = setup([trend()]);
    feature.setTool('trend');
    expect(shown().interactive).toBe(false);
    feature.setTool('cursor');
    expect(shown().interactive).toBe(true);
  });

  it('double-click on a drawing emits onDrawingEdit and does not reach host dblclick handlers', () => {
    const { events, fire, host } = setup([trend()]);
    fire('dblclick', px(15, 100).x, px(15, 100).y);
    expect(events.onDrawingEdit).toHaveBeenCalledWith('t');
    expect(host.dblclick).not.toHaveBeenCalled();
    fire('dblclick', px(15, 200).x, px(15, 200).y);
    expect(host.dblclick).toHaveBeenCalledTimes(1);
  });

  describe('handle drag emits onDrawingMove once at the end and holds the dragged points while setDrawings arrives mid-drag', () => {
    const final = [at(10, 100), at(30, 160)];

    it('takes the press and reports the move once, at the end', () => {
      const { events, fire, dragTo, windowUp, options, container } = setup([
        trend(),
      ]);
      fire('pointerdown', px(20, 100).x, px(20, 100).y, { button: 0 });
      expect(options).toEqual({ handleScroll: false, handleScale: false });
      expect(events.onDrawingSelect).toHaveBeenCalledWith('t');
      dragTo(25, 150);
      expect(container.dataset.dragCursor).toBe('pointer');
      dragTo(30, 160);
      expect(events.onDrawingMove).not.toHaveBeenCalled();
      windowUp();
      expect(events.onDrawingMove).toHaveBeenCalledTimes(1);
      expect(events.onDrawingMove).toHaveBeenCalledWith('t', final);
      expect(options).toEqual({ handleScroll: true, handleScale: true });
      expect(container.dataset.dragCursor).toBeUndefined();
    });

    it('leaves the cursor alone on a click, until the pointer moves', () => {
      const { events, fire, dragTo, windowUp, container } = setup([trend()]);
      fire('pointerdown', px(15, 100).x, px(15, 100).y, { button: 0 });
      expect(events.onDrawingSelect).toHaveBeenCalledWith('t');
      expect(container.dataset.dragCursor).toBeUndefined();
      dragTo(16, 110);
      expect(container.dataset.dragCursor).toBe('grabbing');
      windowUp();
      expect(container.dataset.dragCursor).toBeUndefined();
    });

    it('shows the dragged points until the host passes its own list', () => {
      const { feature, fire, dragTo, windowUp, shown } = setup([trend()]);
      fire('pointerdown', px(20, 100).x, px(20, 100).y, { button: 0 });
      dragTo(25, 150);
      const moved = [at(10, 100), at(25, 150)];
      expect(shown().drawings[0]?.points).toEqual(moved);
      feature.setDrawings([trend()]);
      expect(shown().drawings[0]?.points).toEqual(moved);
      dragTo(30, 160);
      windowUp();
      expect(shown().drawings[0]?.points).toEqual(final);
      // The drag is over: the pointer moves nothing.
      dragTo(40, 160);
      expect(shown().drawings[0]?.points).toEqual(final);
      feature.setDrawings([trend()]);
      expect(shown().drawings[0]?.points).toEqual(trend().points);
    });
  });

  it('reports no move for a drawing the host removed mid-drag', () => {
    const other = drawing('o', 'hline', [at(5, 50)]);
    const { feature, events, fire, dragTo, windowUp, shown } = setup([
      trend(),
      other,
    ]);
    fire('pointerdown', px(20, 100).x, px(20, 100).y, { button: 0 });
    dragTo(25, 150);
    feature.setDrawings([other]);
    windowUp();
    expect(events.onDrawingMove).not.toHaveBeenCalled();
    expect(shown().drawings).toEqual([other]);
  });

  it('shows the list the host passed during a drag that moved nothing', () => {
    const other = drawing('o', 'hline', [at(5, 50)]);
    const { feature, fire, windowUp, shown } = setup([trend(), other]);
    fire('pointerdown', px(20, 100).x, px(20, 100).y, { button: 0 });
    feature.setDrawings([other]);
    expect(shown().drawings).toHaveLength(2);
    windowUp();
    expect(shown().drawings).toEqual([other]);
  });

  it('locked drawing selects but does not drag', () => {
    const locked = drawing('l', 'trend', [at(10, 100), at(20, 100)], true);
    const { events, fire, click, windowMove, windowUp, options, shown, host } =
      setup([locked]);
    fire('pointerdown', px(15, 100).x, px(15, 100).y, { button: 0 });
    expect(options).toEqual({ handleScroll: true, handleScale: true });
    expect(host.down).toHaveBeenCalledTimes(1);
    windowMove(px(25, 150).x, px(25, 150).y);
    windowUp();
    expect(shown().drawings[0]?.points).toEqual(locked.points);
    click(px(15, 100).x, px(15, 100).y);
    expect(events.onDrawingSelect).toHaveBeenLastCalledWith('l');
    expect(events.onDrawingMove).not.toHaveBeenCalled();
  });

  it('blur mid-drag ends without onDrawingMove and restores pan and scale', () => {
    const { events, fire, windowMove, windowUp, options, shown } = setup([
      trend(),
    ]);
    fire('pointerdown', px(15, 100).x, px(15, 100).y, { button: 0 });
    windowMove(px(25, 150).x, px(25, 150).y);
    window.dispatchEvent(new Event('blur'));
    expect(options).toEqual({ handleScroll: true, handleScale: true });
    expect(shown().drawings[0]?.points).toEqual(trend().points);
    windowMove(px(30, 160).x, px(30, 160).y);
    windowUp();
    expect(events.onDrawingMove).not.toHaveBeenCalled();
    expect(shown().drawings[0]?.points).toEqual(trend().points);
  });
});
