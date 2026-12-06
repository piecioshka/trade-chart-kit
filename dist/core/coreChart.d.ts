import { type IChartApi } from 'lightweight-charts';
import type { Candle, ChartTexts } from '../types';
import { HandlerList } from './extensions';
import type { PointerHit, PointerKind } from './types';
export type Veto<Event> = HandlerList<[Event], boolean | void>;
export declare const pointerLists: () => Record<PointerKind, Veto<PointerHit>>;
/** The index of the newest bar at or before `time` in bars sorted by time, -1 when there is none. */
export declare function barIndexAt(candles: readonly Candle[], time: number): number;
/** The bar that opens exactly at `time`, or null. */
export declare function candleOpenAt(candles: readonly Candle[], time: number): Candle | null;
export declare function createCoreChart(container: HTMLElement, marginRight: number): IChartApi;
export declare function mergeTexts(base: ChartTexts, patch?: Partial<ChartTexts>): ChartTexts;
