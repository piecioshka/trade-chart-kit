import { describe, expect, it } from 'vitest';
import { seriesData, tintOf } from './seriesData';
import type { IndicatorOutput } from './types';

const line: IndicatorOutput = {
  key: 'line',
  color: '#2962ff',
  kind: 'line',
  points: [
    { time: 10, value: 1 },
    { time: 30, value: 3 },
  ],
};

const histogram: IndicatorOutput = {
  key: 'bars',
  color: '#26a69a',
  kind: 'histogram',
  points: [
    { time: 10, value: 1, color: '#ff0000' },
    { time: 20, value: -2 },
  ],
};

describe('tintOf', () => {
  it('leaves colors alone without an opacity or at 100', () => {
    expect(tintOf(undefined)('#ff0000')).toBe('#ff0000');
    expect(tintOf(100)('#ff0000')).toBe('#ff0000');
  });

  it('makes colors see-through by the opacity', () => {
    expect(tintOf(60)('#ff0000')).toBe('rgba(255, 0, 0, 0.6)');
  });
});

describe('seriesData', () => {
  it('gives a line its points', () => {
    expect(seriesData(line, tintOf(undefined))).toEqual([
      { time: 10, value: 1 },
      { time: 30, value: 3 },
    ]);
  });

  it('gives whitespace on bars without a value when the line breaks', () => {
    expect(seriesData(line, tintOf(undefined), [10, 20, 30])).toEqual([
      { time: 10, value: 1 },
      { time: 20 },
      { time: 30, value: 3 },
    ]);
  });

  it('tints the own colors of histogram bars with the opacity', () => {
    expect(seriesData(histogram, tintOf(60), [10, 20, 30])).toEqual([
      { time: 10, value: 1, color: 'rgba(255, 0, 0, 0.6)' },
      { time: 20, value: -2, color: undefined },
    ]);
  });
});
