import { fromPartial } from '@total-typescript/shoehorn';
import type {
  IPrimitivePaneRenderer,
  SeriesAttachedParameter,
  Time,
} from 'lightweight-charts';
import { describe, expect, it, vi } from 'vitest';
import { FootprintPrimitive } from './FootprintPrimitive';
import type { FootprintBar } from './types';

type Target = Parameters<IPrimitivePaneRenderer['draw']>[0];

const barAt = (time: number): FootprintBar => ({
  time,
  levels: new Map([
    [98, { buy: 1500, sell: 300 }],
    [96, { buy: 10, sell: 40 }],
  ]),
});

interface DrawOptions {
  visible?: boolean;
  bars?: readonly FootprintBar[];
  /** The x of a bar time, or null when the time is not on the time scale. */
  xOf?: (time: number) => number | null;
}

/** Draws the bars on a fake canvas and returns what was written and filled. */
function draw({
  visible = true,
  bars = [barAt(60)],
  xOf = () => 400,
}: DrawOptions) {
  const texts: string[] = [];
  const fills: number[] = [];
  const context = fromPartial<CanvasRenderingContext2D>({
    fillRect: (x: number) => fills.push(x),
    strokeRect: () => undefined,
    fillText: (text: string) => texts.push(text),
  });
  const target = fromPartial<Target>({
    useMediaCoordinateSpace: (
      callback: (scope: {
        context: CanvasRenderingContext2D;
        mediaSize: { width: number; height: number };
      }) => void,
    ) => callback({ context, mediaSize: { width: 800, height: 400 } }),
  });
  const params = fromPartial<SeriesAttachedParameter<Time>>({
    requestUpdate: vi.fn(),
    series: {
      coordinateToPrice: (y: number) => 100 - y / 10,
      priceToCoordinate: (price: number) => (100 - price) * 10,
    },
    chart: {
      timeScale: () => ({
        options: () => ({ barSpacing: 90 }),
        timeToCoordinate: (time: number) => xOf(time),
      }),
      options: () => ({ layout: { fontFamily: 'sans-serif' } }),
    },
  });
  const primitive = new FootprintPrimitive();
  primitive.attached(params);
  primitive.update({ visible, tick: 0.5, bars });
  primitive.paneViews()[0]?.renderer()?.draw(target);
  return { texts, fills };
}

describe('FootprintPrimitive', () => {
  it('writes sold x bought in each row and the delta under the bar', () => {
    const { texts } = draw({});
    expect(texts).toContain('300×1.5K');
    expect(texts).toContain('40×10');
    expect(texts).toContain('+1.2K');
  });

  it('draws nothing while hidden', () => {
    expect(draw({ visible: false })).toEqual({ texts: [], fills: [] });
  });

  it('draws nothing for an empty list', () => {
    expect(draw({ bars: [] })).toEqual({ texts: [], fills: [] });
  });

  it('skips a bar whose time is not on the time scale and still draws the others', () => {
    const { texts } = draw({
      bars: [barAt(0), barAt(60)],
      xOf: (time) => (time === 0 ? null : 400),
    });
    expect(texts.filter((text) => text.startsWith('+'))).toEqual(['+1.2K']);
    expect(texts).toHaveLength(3);
  });

  it('draws nothing when every bar is off the time scale', () => {
    expect(draw({ xOf: () => null })).toEqual({ texts: [], fills: [] });
  });

  it('skips a bar far outside the view', () => {
    expect(draw({ xOf: () => 5000 })).toEqual({ texts: [], fills: [] });
  });
});
