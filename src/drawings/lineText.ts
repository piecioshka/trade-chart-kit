import { channelLines, distance, type Px } from './geometry';
import type { ChartDrawing, TextAlign } from './model';

/** Distance of left or right aligned text from the end of its line. */
export const LINE_TEXT_INSET = 8;

/** The straight piece of a line its text runs along, read from `from` to `to`. */
export interface TextRun {
  from: Px;
  to: Px;
  align: TextAlign;
}

/** Ends in reading order: left to right, and bottom to top on a vertical line. */
function readable(a: Px, b: Px): [Px, Px] {
  return b.x < a.x || (b.x === a.x && b.y > a.y) ? [b, a] : [a, b];
}

const OPPOSITE: Record<TextAlign, TextAlign> = {
  left: 'right',
  center: 'center',
  right: 'left',
};

/** The first, the last or the halfway segment of a path, from its left end. */
function pathRun(points: readonly Px[], align: TextAlign): TextRun | null {
  const first = points[0];
  const last = points.at(-1);
  if (!first || !last) return null;
  const ordered = first.x <= last.x ? points : [...points].reverse();
  const segments = ordered.slice(1).flatMap((end, index) => {
    const start = ordered[index];
    const length = start ? distance(start, end) : 0;
    return start && length > 0 ? [{ start, end, length }] : [];
  });
  const half = segments.reduce((sum, { length }) => sum + length, 0) / 2;
  let passed = 0;
  const halfway = segments.find(({ length }) => (passed += length) >= half);
  const segment = {
    left: segments[0],
    center: halfway,
    right: segments.at(-1),
  }[align];
  if (!segment) return null;
  const [from, to] = readable(segment.start, segment.end);
  // A segment that runs backwards is read from its other end.
  return { from, to, align: from === segment.start ? align : OPPOSITE[align] };
}

/** Where the text of a line goes; null when the line has no place for one. */
export function lineTextRun(
  { kind, style }: Pick<ChartDrawing, 'kind' | 'style'>,
  points: readonly Px[],
  { width, height }: { width: number; height: number },
): TextRun | null {
  const [a, b, c] = points;
  const align = style.textAlign;
  if (!a) return null;
  const along = (start: Px, end: Px): TextRun => {
    const [from, to] = readable(start, end);
    return { from, to, align };
  };
  switch (kind) {
    case 'hline':
      return along({ x: 0, y: a.y }, { x: width, y: a.y });
    case 'hray':
      return a.x < width
        ? along({ x: Math.max(a.x, 0), y: a.y }, { x: width, y: a.y })
        : null;
    case 'vline':
      return along({ x: a.x, y: height }, { x: a.x, y: 0 });
    case 'trend':
    case 'arrow':
      return b ? along(a, b) : null;
    case 'path':
      return pathRun(points, align);
    case 'channel': {
      if (!b || !c) return null;
      const { base, parallel, middle } = channelLines(a, b, c);
      const [upper, lower] =
        parallel[0].y < base[0].y ? [parallel, base] : [base, parallel];
      const line = { above: upper, on: middle, below: lower }[
        style.textPosition
      ];
      return along(line[0], line[1]);
    }
    default:
      return null;
  }
}

/** Distance from the start of the run to the text; centered when it does not fit. */
export function textStart(
  { from, to, align }: TextRun,
  textWidth: number,
  inset: number,
): number {
  const room = distance(from, to) - textWidth;
  if (align === 'center' || room < 2 * inset) return room / 2;
  return align === 'left' ? inset : room - inset;
}
