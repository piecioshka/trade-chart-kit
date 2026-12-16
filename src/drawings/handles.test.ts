import { describe, expect, it } from 'vitest';
import { drawingHandles, middleMark } from './handles';

const at = (handles: ReturnType<typeof drawingHandles>, x: number, y: number) =>
  handles.find((handle) => handle.x === x && handle.y === y);

describe('drawingHandles', () => {
  it('gives a rectangle its corners and the middles of its sides', () => {
    const handles = drawingHandles('rectangle', [
      { x: 0, y: 0 },
      { x: 100, y: 60 },
    ]);
    expect(handles).toHaveLength(8);
    expect(at(handles, 0, 0)?.cursor).toBe('nwse-resize');
    expect(at(handles, 100, 60)?.cursor).toBe('nwse-resize');
    expect(at(handles, 100, 0)).toMatchObject({
      cursor: 'nesw-resize',
      moves: { time: 1, price: 0 },
    });
    expect(at(handles, 100, 30)).toMatchObject({
      cursor: 'ew-resize',
      moves: { time: 1, price: null },
    });
    expect(at(handles, 50, 60)).toMatchObject({
      cursor: 'ns-resize',
      moves: { time: null, price: 1 },
    });
  });

  it('keeps the cursors right for a rectangle drawn upwards', () => {
    const handles = drawingHandles('rectangle', [
      { x: 0, y: 60 },
      { x: 100, y: 0 },
    ]);
    expect(at(handles, 0, 0)?.cursor).toBe('nwse-resize');
    expect(at(handles, 0, 60)?.cursor).toBe('nesw-resize');
  });

  it('leaves the short sides without a handle', () => {
    const handles = drawingHandles('rectangle', [
      { x: 0, y: 0 },
      { x: 100, y: 10 },
    ]);
    expect(handles).toHaveLength(6);
  });

  it('gives other drawings their own points', () => {
    expect(drawingHandles('trend', [{ x: 1, y: 2 }])).toEqual([
      {
        x: 1,
        y: 2,
        moves: { time: 0, price: 0 },
        shape: 'circle',
        cursor: 'pointer',
      },
    ]);
  });
});

describe('middleMark', () => {
  const a = { x: 0, y: 0 };

  it('marks the middle of a trend line', () => {
    expect(middleMark('trend', [a, { x: 100, y: 60 }])).toEqual({
      x: 50,
      y: 30,
    });
  });

  it('leaves out short lines and other drawings', () => {
    expect(middleMark('trend', [a, { x: 20, y: 10 }])).toBeNull();
    expect(middleMark('rectangle', [a, { x: 100, y: 60 }])).toBeNull();
  });
});
