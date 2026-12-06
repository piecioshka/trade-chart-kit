import type { Candle } from '../types';
/**
 * The price of the candle's open, high, low or close nearest to `price`, when
 * it is within `maxDistance` (in pixels, as `distanceOf` measures it); the
 * price itself otherwise.
 */
export declare function snapPrice(price: number, candle: Candle, distanceOf: (level: number) => number, maxDistance: number): number;
