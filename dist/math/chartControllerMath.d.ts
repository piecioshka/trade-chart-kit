import { type LineWidth, type PriceFormatCustom, type Time } from 'lightweight-charts';
import type { Candle } from '../types';
/** A space as wide as a digit, so padded prices keep their digits lined up. */
export declare const FIGURE_SPACE = "\u2007";
/** A price at `precision` decimals with a digit-wide space on each side. */
export declare const padPrice: (price: number, precision: number) => string;
/**
 * Prices on the scale with a digit-wide space on each side: the scale grows by
 * about a fifth and the price sits in its middle, not against its left edge.
 */
export declare function scaleFormat(precision: number): PriceFormatCustom;
export interface PriceRange {
    from: number;
    to: number;
}
/** A price range `factor` times as tall around its middle, as the scale shows it. */
export declare function zoomPriceRange({ from, to }: PriceRange, factor: number, logarithmic: boolean): PriceRange;
/** lightweight-charts takes widths 1 to 4 only. */
export declare function toLineWidth(width: number): LineWidth;
/**
 * The bars live-update state was built on. A new bar, or history loaded
 * anew (new candle objects), means the state has to be built again.
 */
export interface ClosedBars {
    length: number;
    first: Candle | undefined;
    /** The newest closed bar; the one after it is still forming. */
    last: Candle | undefined;
}
export declare const closedBarsOf: (candles: readonly Candle[]) => ClosedBars;
export declare const sameClosedBars: (a: ClosedBars, b: ClosedBars) => boolean;
/** The Heikin Ashi bar after `previous`, as `heikinAshi` builds the series. */
export declare function nextHeikinAshi(previous: Candle | undefined, candle: Candle): Candle;
/** lightweight-charts brands its timestamps; our candles already hold UTC seconds. */
export declare const timeToSeconds: (time: Time | undefined) => number | null;
/** The middle of a baseline chart: the average close of the bars. */
export declare function averageClose(candles: readonly Candle[]): number;
/**
 * Time at a logical bar index, also past the newest bar where the time scale
 * has no bars: whole bars of `timeframeSeconds` after it. Left of the first
 * bar it stays at the first bar.
 */
export declare function extrapolateTime(candles: readonly Candle[], logical: number | undefined, timeframeSeconds: number, skipWeekends?: boolean): number | null;
/**
 * How new candles relate to the shown ones. `tail`: the same history with the
 * newest bar updated or one bar added. `prepend`: older history loaded in
 * front, ending on the same bar.
 */
export declare function candleUpdateKind(previous: readonly Candle[], next: readonly Candle[]): {
    tail: boolean;
    prepend: boolean;
};
