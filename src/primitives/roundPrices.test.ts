import { describe, expect, it } from 'vitest';
import { roundPrices } from './roundPrices';

describe('roundPrices', () => {
  it('picks the prices on a power of ten well above the step', () => {
    expect(roundPrices([84.2, 84.1, 84, 83.9, 83.8])).toEqual([84]);
    expect(roundPrices([1.5, 1.25, 1, 0.75])).toEqual([1]);
    expect(roundPrices([91, 90.5, 90, 89.5, 89])).toEqual([91, 90, 89]);
    expect(roundPrices([52000, 51000, 50000, 49000])).toEqual([50000]);
  });

  it('needs two prices to know the step', () => {
    expect(roundPrices([84])).toEqual([]);
  });
});
