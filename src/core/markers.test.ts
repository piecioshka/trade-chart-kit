import { describe, expect, it } from 'vitest';
import { seriesMarkers } from './markers';
import type { ChartMarker } from './types';

const marker = (
  time: number,
  extra: Partial<ChartMarker> = {},
): ChartMarker => ({
  time,
  position: 'aboveBar',
  shape: 'circle',
  color: '#ff0000',
  ...extra,
});

describe('seriesMarkers', () => {
  it('sorts by time and passes the size to the library marker', () => {
    expect(
      seriesMarkers([marker(20, { size: 0, text: 'B' }), marker(10)]),
    ).toEqual([
      { ...marker(10), time: 10 },
      { ...marker(20, { size: 0, text: 'B' }), time: 20 },
    ]);
  });

  it('leaves the library default without a size', () => {
    expect(seriesMarkers([marker(10)])[0]).not.toHaveProperty('size');
  });
});
