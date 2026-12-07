import type { IPrimitivePaneView, ISeriesPrimitive, SeriesAttachedParameter, Time } from 'lightweight-charts';
import type { Candle } from '../types';
import type { FootprintBar } from './types';
interface FootprintState {
    visible: boolean;
    bars: readonly FootprintBar[];
    /** The chart's candles, for the thin candle next to the cells. */
    candles: readonly Candle[];
    tick: number;
    background: string;
    text: string;
    up: string;
    down: string;
}
/**
 * The volume footprint chart type: inside every bar with live trades, the
 * volume sold × bought at each price row, a bar as long as the row's volume
 * tinted by the side that traded more, the point of control outlined, a thin
 * candle on the left and the bar's delta underneath. Bars from before the
 * chart opened keep their plain candles, the sources do not hand out old trades.
 */
export declare class FootprintPrimitive implements ISeriesPrimitive<Time> {
    private params;
    private state;
    private readonly view;
    attached(params: SeriesAttachedParameter<Time>): void;
    detached(): void;
    update(patch: Partial<FootprintState>): void;
    paneViews(): readonly IPrimitivePaneView[];
    private draw;
    /** Footprint bars are the newest, so the search runs from the end. */
    private candleAt;
    private fontFamily;
    private y;
    private drawBar;
    /**
     * Covers the plain candle the series draws in the bar's slot; returns the lowest y of the
     * bar, or null when its prices are off the scale.
     */
    private clearSlot;
    private drawRows;
    private drawCandle;
    private drawCell;
    private drawCellText;
    /** Bought minus sold over the whole bar, under it. */
    private drawDelta;
}
export {};
