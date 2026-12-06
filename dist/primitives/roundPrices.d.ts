import { type IPrimitivePaneView, type ISeriesPrimitive, type PriceFormat, type SeriesAttachedParameter, type Time } from 'lightweight-charts';
/**
 * The round ones of the prices on a scale: multiples of the first power of ten
 * above the step between them (84.00 among 83.90, 84.10; 90 among 89, 91).
 */
export declare function roundPrices(prices: readonly number[]): number[];
/**
 * Draws the round prices of the scale in bold. The library has one font for
 * them all, so it gets blank labels there and this draws the text instead.
 */
export declare class RoundPricesPrimitive implements ISeriesPrimitive<Time> {
    private params;
    private prices;
    private precision;
    private readonly views;
    attached(params: SeriesAttachedParameter<Time>): void;
    detached(): void;
    priceAxisPaneViews(): readonly IPrimitivePaneView[];
    /** The format of the price series, which tells this what the scale shows. */
    format(precision: number): PriceFormat;
    /** Not percent or an index of 100. */
    private showsPrices;
    private draw;
}
