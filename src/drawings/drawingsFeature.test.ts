// @vitest-environment jsdom
import { fromPartial } from '@total-typescript/shoehorn';
import type {
  IChartApi,
  IPriceLine,
  ISeriesApi,
  ISeriesPrimitive,
  SeriesAttachedParameter,
  SeriesType,
  Time,
} from 'lightweight-charts';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_FEATURES } from '../core/types';
import { withOpacity } from '../palette';
import { DEFAULT_TEXTS, type Candle } from '../types';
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

function drawing(
  id: string,
  kind: DrawingKind,
  points: { time: number; price: number }[],
): ChartDrawing {
  return { id, kind, points, style: defaultStyle(kind), text: '' };
}

/** A chart that maps bars and prices to pixels linearly. */
function fakeChart() {
  const chart = fromPartial<IChartApi>({
    timeScale: () => ({
      logicalToCoordinate: (logical: number) => logical * BAR_PX,
      coordinateToLogical: (x: number) => Math.floor(x / BAR_PX),
      width: () => PANE_WIDTH,
    }),
    options: () => ({ localization: {} }),
  });
  const series = fromPartial<ISeriesApi<SeriesType>>({
    priceToCoordinate: (price: number) => ZERO_Y - price,
    priceFormatter: () => ({ format: (price: number) => String(price) }),
    createPriceLine: () => fromPartial<IPriceLine>({ applyOptions: vi.fn() }),
    removePriceLine: vi.fn(),
  });
  return { chart, series };
}

function setUp() {
  const { chart, series } = fakeChart();
  const texts = { measureBars: DEFAULT_TEXTS.measureBars };
  const attachPrimitive = vi.fn((primitive: ISeriesPrimitive<Time>) => {
    primitive.attached?.(
      fromPartial<SeriesAttachedParameter<Time>>({
        chart,
        series,
        requestUpdate: vi.fn(),
      }),
    );
    return () => primitive.detached?.();
  });
  let primitive: DrawingsPrimitive | null = null;
  const feature = new DrawingsFeature({
    // The tools' hooks are not used here: these cases drive no pointer.
    extensions: fromPartial({
      attachPrimitive,
      candles: () => candles,
      onCandles: () => () => undefined,
      onPointer: () => () => undefined,
      onCrosshairMove: () => () => undefined,
      onKey: () => () => undefined,
    }),
    events: () => ({}),
    state: () => ({
      barSeconds: BAR,
      skipWeekends: false,
      paneHeight: PANE_HEIGHT,
      paneWidth: PANE_WIDTH,
      magnet: false,
      measureBars: texts.measureBars,
    }),
    createPrimitive: () => {
      primitive = new DrawingsPrimitive();
      return primitive;
    },
  });
  const getPrimitive = (): DrawingsPrimitive => {
    if (!primitive) throw new Error('no primitive');
    return primitive;
  };
  return { feature, attachPrimitive, getPrimitive, texts };
}

/** Draws the primitive once on a context that records what it does. */
function render(primitive: DrawingsPrimitive) {
  const calls = { stroke: 0, arc: 0, roundRect: 0 };
  const circles: { radius: number; color: unknown }[] = [];
  const context = fromPartial<CanvasRenderingContext2D>({
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
    fill: vi.fn(),
    setLineDash: vi.fn(),
    stroke: () => {
      calls.stroke += 1;
    },
    arc: (_x: number, _y: number, radius: number) => {
      calls.arc += 1;
      circles.push({ radius, color: context.strokeStyle });
    },
    roundRect: () => {
      calls.roundRect += 1;
    },
  });
  const [view] = primitive.paneViews();
  view?.renderer()?.draw(
    fromPartial({
      useMediaCoordinateSpace: (
        draw: (scope: {
          context: CanvasRenderingContext2D;
          mediaSize: { width: number; height: number };
        }) => void,
      ) => draw({ context, mediaSize: { width: PANE_WIDTH, height: 400 } }),
    }),
  );
  return { ...calls, circles };
}

describe('DrawingsFeature', () => {
  it('features.drawings false attaches no primitive', () => {
    expect(DEFAULT_FEATURES.drawings).toBe(false);
    const { feature, attachPrimitive } = setUp();
    feature.sync(false);
    feature.setDrawings([drawing('a', 'hline', [at(1, 100)])]);
    expect(attachPrimitive).not.toHaveBeenCalled();
    expect(feature.drawingAt(10, ZERO_Y - 100)).toBeNull();
  });

  it('setDrawings renders each drawing once and replaces the list', () => {
    const { feature, getPrimitive } = setUp();
    feature.sync(true);
    const first = [
      drawing('a', 'hline', [at(1, 100)]),
      drawing('b', 'trend', [at(10, 50), at(20, 60)]),
    ];
    feature.setDrawings(first);
    expect(getPrimitive().current().drawings).toEqual(first);
    expect(render(getPrimitive()).stroke).toBe(2);
    const second = [drawing('c', 'vline', [at(5, 0)])];
    feature.setDrawings(second);
    expect(getPrimitive().current().drawings).toEqual(second);
    expect(render(getPrimitive()).stroke).toBe(1);
  });

  it('drawingAt returns the id under a line and null elsewhere and outside pane 0', () => {
    const { feature } = setUp();
    feature.sync(true);
    feature.setDrawings([
      drawing('t', 'trend', [at(10, 100), at(20, 100)]),
      // Below the main pane: y 450.
      drawing('low', 'hline', [at(1, -150)]),
      drawing('h', 'hline', [at(1, 200)]),
    ]);
    expect(feature.drawingAt(150, ZERO_Y - 100)).toBe('t');
    expect(feature.drawingAt(150, ZERO_Y - 150)).toBeNull();
    expect(feature.drawingAt(150, ZERO_Y + 150)).toBeNull();
    expect(feature.drawingAt(150, ZERO_Y - 200)).toBe('h');
    expect(feature.drawingAt(-5, ZERO_Y - 200)).toBeNull();
    expect(feature.drawingAt(PANE_WIDTH + 20, ZERO_Y - 200)).toBeNull();
  });

  it('the selected drawing shows its handles', () => {
    const { feature, getPrimitive } = setUp();
    feature.sync(true);
    feature.setDrawings([drawing('t', 'trend', [at(10, 100), at(20, 100)])]);
    expect(render(getPrimitive()).arc).toBe(0);
    feature.setSelected('t');
    expect(getPrimitive().current().selectedId).toBe('t');
    // Both ends and the middle.
    expect(render(getPrimitive()).arc).toBe(3);
    feature.setSelected(null);
    expect(render(getPrimitive()).arc).toBe(0);
  });

  it('the hovered drawing shows its handles and the middle circle', () => {
    const { feature, getPrimitive } = setUp();
    feature.sync(true);
    feature.setDrawings([drawing('t', 'trend', [at(10, 100), at(20, 100)])]);
    getPrimitive().setHovered('t');
    expect(render(getPrimitive()).arc).toBe(3);
    getPrimitive().setHovered(null);
    expect(render(getPrimitive()).arc).toBe(0);
  });

  it('the middle circle is smaller than the ends and has the color of the line', () => {
    const { feature, getPrimitive } = setUp();
    feature.sync(true);
    const line = drawing('t', 'trend', [at(10, 100), at(20, 100)]);
    const style = { ...line.style, color: '#ff8800', opacity: 100, width: 2 };
    feature.setDrawings([{ ...line, style }]);
    feature.setSelected('t');
    const [first, second, middle] = render(getPrimitive()).circles;
    expect(first).toEqual({ radius: 4.5, color: '#2962ff' });
    expect(second).toEqual(first);
    expect(middle).toEqual({ radius: 3, color: withOpacity('#ff8800', 100) });
    // A thick line gets a circle that still stands out of it.
    feature.setDrawings([{ ...line, style: { ...style, width: 6 } }]);
    expect(render(getPrimitive()).circles[2]?.radius).toBe(4);
  });

  it('the measure text uses texts.measureBars', () => {
    const { feature, getPrimitive, texts } = setUp();
    expect(DEFAULT_TEXTS.measureBars).toBe('{count} bars');
    feature.sync(true);
    expect(getPrimitive().current().measureBars).toBe('{count} bars');
    texts.measureBars = '{count} candles';
    feature.refresh();
    expect(getPrimitive().current().measureBars).toBe('{count} candles');
  });

  it('keeps the list and the selection for a primitive attached later', () => {
    const { feature, getPrimitive } = setUp();
    const list = [drawing('t', 'trend', [at(10, 100), at(20, 100)])];
    feature.setDrawings(list);
    feature.setSelected('t');
    feature.sync(true);
    expect(getPrimitive().current()).toMatchObject({
      drawings: list,
      selectedId: 't',
      times: candles.map((candle) => candle.time),
      barSeconds: BAR,
    });
  });
});
