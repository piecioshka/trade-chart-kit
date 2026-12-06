import type { IPrimitivePaneView, ISeriesPrimitive, ISeriesPrimitiveAxisView, SeriesAttachedParameter, Time } from 'lightweight-charts';
import type { Candle } from '../types';
/**
 * Time left until a bar closes: `mm:ss` under an hour, `hh:mm:ss` under a day,
 * `Nd hh h` beyond, the way charting apps show it.
 */
export declare function formatCountdown(seconds: number): string;
/**
 * Black or white text the way lightweight-charts picks it for its own labels,
 * so the countdown matches the price above it.
 */
export declare function labelTextColor(background: string): string;
interface CountdownState {
    visible: boolean;
    last: Candle | null;
    barSeconds: number;
    /** Background: the color of the last price label. */
    up: string;
    down: string;
    /** Fixed color of the last price line, empty to follow the candle. */
    fixed: string;
}
/**
 * A box under the last price label on the price scale with the time left
 * until the newest bar closes, ticking every second.
 */
export declare class BarCountdownPrimitive implements ISeriesPrimitive<Time> {
    private params;
    private timer;
    private state;
    private readonly view;
    /** Never drawn: its text makes the price scale wide enough for the time. */
    private readonly spacers;
    attached(params: SeriesAttachedParameter<Time>): void;
    detached(): void;
    update(patch: Partial<CountdownState>): void;
    priceAxisPaneViews(): readonly IPrimitivePaneView[];
    priceAxisViews(): readonly ISeriesPrimitiveAxisView[];
    /** Until the newest bar closes; null when there is nothing to count down. */
    private secondsLeft;
    private draw;
    /** Where the countdown box goes, in device pixels. */
    private measureBox;
    private paintBox;
    private paintText;
}
export {};
