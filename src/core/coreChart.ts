import { CrosshairMode, createChart, type IChartApi } from 'lightweight-charts';
import type { Candle, ChartTexts } from '../types';
import { OPENING_BAR_SPACING, MARGIN_UNIT_PX } from './chartOptions';
import { HandlerList } from './extensions';
import type { PointerHit, PointerKind } from './types';

export type Veto<Event> = HandlerList<[Event], boolean | void>;

export const pointerLists = (): Record<PointerKind, Veto<PointerHit>> => ({
  down: new HandlerList(),
  move: new HandlerList(),
  up: new HandlerList(),
  click: new HandlerList(),
  dblclick: new HandlerList(),
});

/** The index of the newest bar at or before `time` in bars sorted by time, -1 when there is none. */
export function barIndexAt(candles: readonly Candle[], time: number): number {
  let low = 0;
  let high = candles.length - 1;
  let found = -1;
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    if ((candles[middle]?.time ?? 0) <= time) {
      found = middle;
      low = middle + 1;
    } else high = middle - 1;
  }
  return found;
}

/** The bar that opens exactly at `time`, or null. */
export function candleOpenAt(
  candles: readonly Candle[],
  time: number,
): Candle | null {
  const candle = candles[barIndexAt(candles, time)];
  return candle?.time === time ? candle : null;
}

export function createCoreChart(
  container: HTMLElement,
  marginRight: number,
): IChartApi {
  return createChart(container, {
    autoSize: true,
    crosshair: { mode: CrosshairMode.Normal },
    timeScale: {
      // `TimeLabels` draws them.
      tickMarkFormatter: () => '',
      barSpacing: OPENING_BAR_SPACING,
      rightOffset: (marginRight * MARGIN_UNIT_PX) / OPENING_BAR_SPACING,
      // The library's own wheel zoom (with `wheelZoom` off) keeps the newest bar where it is.
      rightBarStaysOnScroll: true,
    },
    rightPriceScale: { scaleMargins: { top: 0.08, bottom: 0.24 } },
  });
}

export function mergeTexts(
  base: ChartTexts,
  patch: Partial<ChartTexts> = {},
): ChartTexts {
  return { ...base, ...patch, legend: { ...base.legend, ...patch.legend } };
}
