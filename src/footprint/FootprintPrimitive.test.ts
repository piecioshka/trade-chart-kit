import { fromPartial } from '@total-typescript/shoehorn';
import type {
  IPrimitivePaneRenderer,
  SeriesAttachedParameter,
  Time,
} from 'lightweight-charts';
import { describe, expect, it, vi } from 'vitest';
import { FootprintPrimitive } from './FootprintPrimitive';

type Target = Parameters<IPrimitivePaneRenderer['draw']>[0];

/** Draws one bar with a 20-row range and returns the texts written on the canvas. */
function drawTexts(visible: boolean): string[] {
  const texts: string[] = [];
  const context = fromPartial<CanvasRenderingContext2D>({
    fillRect: () => undefined,
    strokeRect: () => undefined,
    fillText: (text: string) => texts.push(text),
  });
  const target = fromPartial<Target>({
    useMediaCoordinateSpace: (
      draw: (scope: {
        context: CanvasRenderingContext2D;
        mediaSize: { width: number; height: number };
      }) => void,
    ) => draw({ context, mediaSize: { width: 800, height: 400 } }),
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
        timeToCoordinate: () => 400,
      }),
      options: () => ({ layout: { fontFamily: 'sans-serif' } }),
    },
  });
  const primitive = new FootprintPrimitive();
  primitive.attached(params);
  primitive.update({
    visible,
    tick: 0.5,
    bars: [
      {
        time: 60,
        levels: new Map([
          [98, { buy: 1500, sell: 300 }],
          [96, { buy: 10, sell: 40 }],
        ]),
      },
    ],
  });
  const view = primitive.paneViews()[0];
  view?.renderer()?.draw(target);
  return texts;
}

describe('FootprintPrimitive', () => {
  it('writes sold x bought in each row and the delta under the bar', () => {
    const texts = drawTexts(true);
    expect(texts).toContain('300×1.5K');
    expect(texts).toContain('40×10');
    expect(texts).toContain('+1.2K');
  });

  it('draws nothing while hidden', () => {
    expect(drawTexts(false)).toEqual([]);
  });
});
