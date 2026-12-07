import { describe, expect, it } from 'vitest';
import { defaultStyle, dragPoints, KIND_SPECS } from './model';

describe('dragPoints', () => {
  const original = [
    { time: 100, price: 10 },
    { time: 200, price: 20 },
  ];

  it('moves every point by the drag offset', () => {
    expect(
      dragPoints(
        original,
        null,
        { time: 150, price: 15 },
        { time: 250, price: 12 },
      ),
    ).toEqual([
      { time: 200, price: 7 },
      { time: 300, price: 17 },
    ]);
  });

  it('moves only the grabbed point', () => {
    expect(
      dragPoints(
        original,
        { time: 1, price: 1 },
        { time: 200, price: 20 },
        { time: 260, price: 25 },
      ),
    ).toEqual([original[0], { time: 260, price: 25 }]);
  });

  it('moves only one side when its handle is grabbed', () => {
    expect(
      dragPoints(
        original,
        { time: 1, price: null },
        { time: 200, price: 15 },
        { time: 260, price: 18 },
      ),
    ).toEqual([original[0], { time: 260, price: 20 }]);
  });
});

describe('long and short positions', () => {
  it('are placed with one click but stored with three points', () => {
    expect(KIND_SPECS.long).toMatchObject({ points: 3, clicks: 1 });
    expect(KIND_SPECS.short).toMatchObject({ points: 3, clicks: 1 });
  });
});

describe('horizontal line text', () => {
  it('starts empty, right above the line, in the line color', () => {
    expect(defaultStyle('hline')).toMatchObject({
      textColor: null,
      bold: false,
      italic: false,
      textAlign: 'right',
      textPosition: 'above',
    });
  });
});
