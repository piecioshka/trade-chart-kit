import { describe, expect, it } from 'vitest';
import { lineTextRun, textStart } from './lineText';
import { defaultStyle, type DrawingKind, type DrawingStyle } from './model';

const size = { width: 800, height: 400 };
const at = (x: number, y: number) => ({ x, y });
const run = (
  kind: DrawingKind,
  points: { x: number; y: number }[],
  style: Partial<DrawingStyle> = {},
) =>
  lineTextRun(
    { kind, style: { ...defaultStyle(kind), ...style } },
    points,
    size,
  );

describe('lineTextRun', () => {
  it('spans the chart on a horizontal line and starts a ray at its point', () => {
    expect(run('hline', [at(300, 50)])).toMatchObject({
      from: at(0, 50),
      to: at(800, 50),
    });
    expect(run('hray', [at(300, 50)])?.from).toEqual(at(300, 50));
    expect(run('hray', [at(-40, 50)])?.from).toEqual(at(0, 50));
    expect(run('hray', [at(900, 50)])).toBeNull();
  });

  it('reads a vertical line from the bottom up', () => {
    expect(run('vline', [at(300, 50)])).toMatchObject({
      from: at(300, 400),
      to: at(300, 0),
    });
  });

  it('reads a line drawn to the left from its left end', () => {
    const kinds: DrawingKind[] = ['trend', 'arrow'];
    for (const kind of kinds)
      expect(run(kind, [at(200, 10), at(100, 90)])).toMatchObject({
        from: at(100, 90),
        to: at(200, 10),
      });
  });

  it('puts the text of a channel on its upper, middle or lower line', () => {
    const points = [at(0, 100), at(100, 100), at(50, 40)];
    const y = (textPosition: DrawingStyle['textPosition']) =>
      run('channel', points, { textPosition })?.from.y;
    expect([y('above'), y('on'), y('below')]).toEqual([40, 70, 100]);
  });

  it('puts the text of a path on its first, halfway or last segment', () => {
    const points = [at(0, 0), at(50, 0), at(250, 0), at(300, 0)];
    const from = (textAlign: DrawingStyle['textAlign'], path = points) =>
      run('path', path, { textAlign })?.from.x;
    expect([from('left'), from('center'), from('right')]).toEqual([0, 50, 250]);
    expect(from('left', [...points].reverse())).toBe(0);
  });

  it('keeps the text of a path at its end when the last segment turns back', () => {
    expect(
      run('path', [at(0, 0), at(200, 0), at(100, 50)], { textAlign: 'right' }),
    ).toEqual({ from: at(100, 50), to: at(200, 0), align: 'left' });
  });

  it('has no place on other drawings', () => {
    expect(run('rectangle', [at(0, 0), at(9, 9)])).toBeNull();
  });
});

describe('textStart', () => {
  const line = { from: at(0, 0), to: at(100, 0) };
  it('aligns the text inside the line, and centers one that does not fit', () => {
    expect(textStart({ ...line, align: 'left' }, 40, 8)).toBe(8);
    expect(textStart({ ...line, align: 'center' }, 40, 8)).toBe(30);
    expect(textStart({ ...line, align: 'right' }, 40, 8)).toBe(52);
    expect(textStart({ ...line, align: 'right' }, 120, 8)).toBe(-10);
  });
});
