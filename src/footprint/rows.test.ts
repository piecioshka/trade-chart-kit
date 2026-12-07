import { describe, expect, it } from 'vitest';
import { groupLevels, rowStep } from './rows';

describe('footprint rows', () => {
  it('picks a round row step and merges prices into its rows', () => {
    expect(rowStep(1.4, 0.01)).toBe(0.1);
    expect(rowStep(0.01, 0.01)).toBe(0.01);
    const bar = {
      time: 0,
      levels: new Map([
        [100.04, { buy: 1, sell: 0 }],
        [100.06, { buy: 0, sell: 2 }],
        [100.12, { buy: 3, sell: 0 }],
      ]),
    };
    expect(groupLevels(bar, 0.1)).toEqual(
      new Map([
        [100, { buy: 1, sell: 2 }],
        [100.1, { buy: 3, sell: 0 }],
      ]),
    );
  });
});
