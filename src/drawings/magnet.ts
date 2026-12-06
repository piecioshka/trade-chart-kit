import type { Candle } from '../types';

/**
 * The price of the candle's open, high, low or close nearest to `price`, when
 * it is within `maxDistance` (in pixels, as `distanceOf` measures it); the
 * price itself otherwise.
 */
export function snapPrice(
  price: number,
  candle: Candle,
  distanceOf: (level: number) => number,
  maxDistance: number,
): number {
  let best = price;
  let bestDistance = maxDistance;
  for (const level of [candle.open, candle.high, candle.low, candle.close]) {
    const distance = distanceOf(level);
    if (distance <= bestDistance) {
      best = level;
      bestDistance = distance;
    }
  }
  return best;
}
