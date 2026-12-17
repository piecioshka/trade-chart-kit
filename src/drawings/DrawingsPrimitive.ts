import type {
  IPrimitivePaneRenderer,
  IPrimitivePaneView,
  ISeriesPrimitive,
  ISeriesPrimitiveAxisView,
  IPriceLine,
  PrimitiveHoveredItem,
  SeriesAttachedParameter,
  Time,
} from 'lightweight-charts';
import {
  arrowHead,
  channelLines,
  distance,
  distanceToPolyline,
  fibExtensionLevels,
  fibLevels,
  markerPolygon,
  pitchforkLines,
  pointInPolygon,
  timeToLogical,
  type Px,
} from './geometry';
import { contrastText, withOpacity } from '../palette';
import { logicalToX } from '../math/logicalPosition';
import { applyDash } from '../render/dash';
import { toTime } from '../time/time';
import { isLineMode, placeBars } from './barsPattern';
import { drawingHandles, middleMark, type Handle } from './handles';
import { measureLines, measureStats } from './measure';
import { LINE_TEXT_INSET, lineTextRun, textStart } from './lineText';
import {
  hasLineText,
  type ChartDrawing,
  type DrawingStyle,
  type TextPosition,
} from './model';
import { positionStats } from './position';

/** How a circle or square on a drawing looks. */
interface MarkLook {
  radius: number;
  color: string;
}

type RenderTarget = Parameters<IPrimitivePaneRenderer['draw']>[0];

const HIT_TOLERANCE = 6;
const HANDLE_RADIUS = 4.5;
/** The same on every drawing, so handles stand out from its own color. */
const HANDLE_COLOR = '#2962ff';
/** The middle circle of a trend line is smaller than the handles at its ends. */
const MIDDLE_RADIUS = 3;
/** Grabbing a point of a drawing is a bit more forgiving than its drawn handle. */
const HANDLE_HIT = 8;
/** Space between a line and its text, and the line's gap around it. */
const LINE_TEXT_GAP = 4;
const FONT_FAMILY =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const UP_COLOR = '#089981';
const DOWN_COLOR = '#f23645';
/** Fill of the zones of a position and of a measurement, in percent. */
const ZONE_OPACITY = 18;
const LABEL_FONT = `12px ${FONT_FAMILY}`;
/** Width of a bar of a bars pattern, as a share of the space between two. */
const BAR_SHARE = 0.6;
const LABEL_PAD = 5;
const LABEL_LINE = 15;
/** Id of the measurement the Shift click makes; it has no handles. */
export const MEASURE_ID = 'measure';
const FIB_COLORS: Record<number, string> = {
  0: '#787b86',
  0.236: '#f23645',
  0.382: '#ff9800',
  0.5: '#4caf50',
  0.618: '#089981',
  0.786: '#00bcd4',
  1: '#787b86',
  1.618: '#2962ff',
  2.618: '#f23645',
  3.618: '#9c27b0',
  4.236: '#e91e63',
};

interface Projected {
  drawing: ChartDrawing;
  points: Px[];
}

/** The text of a line, placed `start` pixels from `origin` along `angle`. */
interface LineText {
  label: string;
  font: string;
  width: number;
  origin: Px;
  angle: number;
  start: number;
}

export interface DrawingsState {
  drawings: readonly ChartDrawing[];
  /** The drawing being placed, with the cursor as its last point. */
  preview: ChartDrawing | null;
  selectedId: string | null;
  /** The drawing under the pointer, which shows its points like a selected one. */
  hoveredId: string | null;
  /** Bar open times of the loaded candles, ascending. */
  times: number[];
  barSeconds: number;
  /** Weekend bars are hidden, so times past the newest bar skip them too. */
  skipWeekends: boolean;
  /** How a measurement counts bars; `{count}` stands for the number. */
  measureBars: string;
  /** Hover and click hits only make sense while the cursor tool is active. */
  interactive: boolean;
}

const arrowHeadSize = (lineWidth: number) => 8 + lineWidth * 2;

/** Where the text of a line sits across it, `offset` pixels off the line. */
function textPlacement(
  position: TextPosition,
  offset: number,
): { baseline: CanvasTextBaseline; y: number } {
  if (position === 'above') return { baseline: 'bottom', y: -offset };
  if (position === 'below') return { baseline: 'top', y: offset };
  return { baseline: 'middle', y: 0 };
}

function strokePath(
  context: CanvasRenderingContext2D,
  points: readonly Px[],
  closed = false,
): void {
  context.beginPath();
  points.forEach((point, index) =>
    index === 0
      ? context.moveTo(point.x, point.y)
      : context.lineTo(point.x, point.y),
  );
  if (closed) context.closePath();
}

/** Color of an area's background, with its own opacity. */
function fillColor(style: DrawingStyle): string {
  return withOpacity(style.fillColor ?? style.color, style.fillOpacity);
}

function fillCurrentPath(
  context: CanvasRenderingContext2D,
  style: DrawingStyle,
): void {
  context.save();
  context.fillStyle = fillColor(style);
  context.fill();
  context.restore();
}

export class DrawingsPrimitive implements ISeriesPrimitive<Time> {
  private params: SeriesAttachedParameter<Time> | null = null;
  private state: DrawingsState = {
    drawings: [],
    preview: null,
    selectedId: null,
    hoveredId: null,
    times: [],
    barSeconds: 3600,
    skipWeekends: false,
    measureBars: '{count} bars',
    interactive: true,
  };
  /** Price labels of horizontal lines on the axis, by drawing id. */
  private readonly axisLabels = new Map<string, IPriceLine>();
  /** Text boxes measured while drawing, reused for hit tests. */
  private textBoxes = new Map<string, { a: Px; b: Px }>();
  private readonly paneView: IPrimitivePaneView = {
    zOrder: () => 'top',
    renderer: () => ({ draw: (target) => this.draw(target) }),
  };

  attached(params: SeriesAttachedParameter<Time>): void {
    this.params = params;
    this.syncAxisLabels();
  }

  detached(): void {
    const series = this.params?.series;
    this.axisLabels.forEach((line) => series?.removePriceLine(line));
    this.axisLabels.clear();
    this.params = null;
  }

  update(patch: Partial<DrawingsState>): void {
    this.state = { ...this.state, ...patch };
    if (patch.drawings) this.syncAxisLabels();
    this.params?.requestUpdate();
  }

  /** What is drawn now: the drawings, the selection and the rest of the state. */
  current(): Readonly<DrawingsState> {
    return this.state;
  }

  /** Shows the points of the drawing under the pointer; null when there is none. */
  setHovered(hoveredId: string | null): void {
    if (hoveredId !== this.state.hoveredId) this.update({ hoveredId });
  }

  paneViews(): readonly IPrimitivePaneView[] {
    return [this.paneView];
  }

  /** Vertical lines get their time on the axis. */
  timeAxisViews(): readonly ISeriesPrimitiveAxisView[] {
    const chart = this.params?.chart;
    const format = chart?.options().localization.timeFormatter;
    if (!chart || !format) return [];
    const width = chart.timeScale().width();
    return this.project(
      this.state.drawings.filter((drawing) => drawing.kind === 'vline'),
    ).flatMap(({ drawing, points: [at] }) => {
      const [point] = drawing.points;
      if (!at || !point || at.x < 0 || at.x > width) return [];
      const { color } = drawing.style;
      return [
        {
          coordinate: () => at.x,
          text: () => format(toTime(point.time)),
          textColor: () => contrastText(color),
          backColor: () => color,
        },
      ];
    });
  }

  /**
   * Horizontal lines get their price on the axis as a price line without a
   * line, so the label is the same size as the chart's own price labels.
   */
  private syncAxisLabels(): void {
    const series = this.params?.series;
    if (!series) return;
    const lines = this.state.drawings.flatMap((drawing) => {
      const point = drawing.points[0];
      return (drawing.kind === 'hline' || drawing.kind === 'hray') && point
        ? [{ id: drawing.id, price: point.price, color: drawing.style.color }]
        : [];
    });
    const wanted = new Set(lines.map((line) => line.id));
    this.axisLabels.forEach((line, id) => {
      if (wanted.has(id)) return;
      series.removePriceLine(line);
      this.axisLabels.delete(id);
    });
    lines.forEach(({ id, price, color }) => {
      const options = {
        price,
        lineVisible: false,
        axisLabelVisible: true,
        axisLabelColor: color,
        axisLabelTextColor: contrastText(color),
      };
      const existing = this.axisLabels.get(id);
      if (existing) existing.applyOptions(options);
      else this.axisLabels.set(id, series.createPriceLine(options));
    });
  }

  hitTest(x: number, y: number): PrimitiveHoveredItem | null {
    if (!this.state.interactive) return null;
    const handle = this.handleHit(x, y);
    if (handle) return handle;
    const cursor = { x, y };
    let best: PrimitiveHoveredItem | null = null;
    for (const projected of this.project(this.state.drawings)) {
      const gap = this.hitDistance(projected, cursor);
      if (gap === null || (best?.distance ?? Infinity) <= gap) continue;
      best = {
        externalId: projected.drawing.id,
        zOrder: 'top',
        // A hand: grabbing shows only once the drawing is held.
        cursorStyle: 'pointer',
        distance: gap,
        hitTestPriority: 1,
      };
    }
    return best;
  }

  /** Handle of a drawing under the cursor, for reshaping the drawing with it. */
  handleAt(x: number, y: number): { id: string; handle: Handle } | null {
    if (!this.state.interactive) return null;
    const cursor = { x, y };
    for (const { drawing, points } of this.project(this.state.drawings)) {
      // A locked drawing has no handles to grab.
      if (drawing.locked) continue;
      const [handle] = drawingHandles(drawing.kind, points)
        .filter((item) => distance(item, cursor) <= HANDLE_HIT)
        .sort((a, b) => distance(a, cursor) - distance(b, cursor));
      if (handle) return { id: drawing.id, handle };
    }
    return null;
  }

  /** The cursor over a handle tells which way it stretches the drawing. */
  private handleHit(x: number, y: number): PrimitiveHoveredItem | null {
    const hit = this.handleAt(x, y);
    if (!hit) return null;
    return {
      externalId: hit.id,
      zOrder: 'top',
      cursorStyle: hit.handle.cursor,
      distance: 0,
      hitTestPriority: 2,
    };
  }

  private project(drawings: readonly ChartDrawing[]): Projected[] {
    const params = this.params;
    if (!params) return [];
    const timeScale = params.chart.timeScale();
    const { times, barSeconds, skipWeekends } = this.state;
    return drawings.flatMap((drawing) => {
      const points: Px[] = [];
      for (const point of drawing.points) {
        const logical = timeToLogical(
          times,
          point.time,
          barSeconds,
          skipWeekends,
        );
        const x = logical === null ? null : logicalToX(timeScale, logical);
        const y = params.series.priceToCoordinate(point.price);
        if (x === null || y === null) return [];
        points.push({ x, y });
      }
      return [{ drawing, points }];
    });
  }

  private priceToY(price: number): number | null {
    return this.params?.series.priceToCoordinate(price) ?? null;
  }

  private draw(target: RenderTarget): void {
    const { drawings, preview, selectedId, hoveredId } = this.state;
    const all = preview ? [...drawings, preview] : drawings;
    target.useMediaCoordinateSpace(({ context, mediaSize }) => {
      this.project(all).forEach((projected) => {
        const text = this.placeLineText(context, projected, mediaSize);
        context.save();
        this.drawOne(context, projected, mediaSize, text);
        context.restore();
        if (text) this.drawLineText(context, projected.drawing, text);
        if (
          !projected.drawing.locked &&
          (projected.drawing.id === selectedId ||
            projected.drawing.id === hoveredId ||
            (projected.drawing === preview && preview.id !== MEASURE_ID))
        )
          this.drawHandles(context, projected, text);
      });
    });
  }

  private drawOne(
    context: CanvasRenderingContext2D,
    { drawing, points }: Projected,
    size: { width: number; height: number },
    text: LineText | null,
  ): void {
    const { width, height } = size;
    const { style } = drawing;
    const cutOut =
      text && style.textPosition === 'on'
        ? () => this.cutOutText(context, drawing, text, size)
        : undefined;
    // Only the middle line of a channel makes room, not its background.
    if (drawing.kind !== 'channel') cutOut?.();
    const line = withOpacity(style.color, style.opacity);
    context.strokeStyle = line;
    context.fillStyle = line;
    context.lineWidth = style.width;
    context.lineJoin = 'round';
    applyDash(context, style.dash, style.width);
    const [a, b, c] = points;
    if (!a) return;

    switch (drawing.kind) {
      case 'hline':
        strokePath(context, [
          { x: 0, y: a.y },
          { x: width, y: a.y },
        ]);
        context.stroke();
        return;
      case 'hray':
        strokePath(context, [a, { x: Math.max(a.x, width), y: a.y }]);
        context.stroke();
        return;
      case 'vline':
        strokePath(context, [
          { x: a.x, y: 0 },
          { x: a.x, y: height },
        ]);
        context.stroke();
        return;
      case 'trend':
      case 'path':
      case 'brush':
        strokePath(context, points);
        context.stroke();
        return;
      case 'arrow':
        this.drawArrow(context, points);
        return;
      case 'rectangle':
      case 'triangle':
        if (!b) return;
        strokePath(context, this.outline(drawing, points), true);
        if (style.fill) fillCurrentPath(context, style);
        context.stroke();
        return;
      case 'circle':
        if (!b) return;
        context.beginPath();
        context.arc(a.x, a.y, distance(a, b), 0, Math.PI * 2);
        if (style.fill) fillCurrentPath(context, style);
        context.stroke();
        return;
      case 'channel':
        this.drawChannel(context, drawing, [a, b, c], cutOut);
        return;
      case 'arrowUp':
      case 'arrowDown':
        context.setLineDash([]);
        strokePath(context, this.outline(drawing, points), true);
        context.fill();
        return;
      case 'text':
        this.drawText(context, drawing, a);
        return;
      case 'fib':
        this.drawFib(context, drawing, a, b);
        return;
      case 'fibExtension':
        this.drawFibExtension(context, drawing, points, width);
        return;
      case 'pitchfork':
        this.drawPitchfork(context, drawing, points, width);
        return;
      case 'barsPattern':
        this.drawBars(context, { drawing, points }, width);
        return;
      case 'measure':
        this.drawMeasure(context, drawing, a, b);
        return;
      case 'long':
      case 'short':
        this.drawPosition(context, drawing, points);
        return;
    }
  }

  /** Pixels of the bars of a pattern and the space between two of them. */
  private patternBars({ drawing, points }: Projected) {
    const bars = drawing.bars ?? [];
    const [a, b] = points;
    return {
      bars: placeBars(
        bars,
        drawing.style.barsMode,
        drawing.points,
        points,
        (price) => this.priceToY(price),
      ),
      spacing: a && b ? Math.abs(b.x - a.x) / Math.max(bars.length - 1, 1) : 0,
    };
  }

  private drawBars(
    context: CanvasRenderingContext2D,
    projected: Projected,
    width: number,
  ): void {
    const { bars, spacing } = this.patternBars(projected);
    context.setLineDash([]);
    if (isLineMode(projected.drawing.style.barsMode)) {
      strokePath(
        context,
        bars.map(({ x, from }) => ({ x, y: from })),
      );
      context.stroke();
      return;
    }
    const barWidth = Math.max(spacing * BAR_SHARE, 1);
    for (const { x, from, to } of bars) {
      if (x < -barWidth || x > width + barWidth) continue;
      context.fillRect(
        x - barWidth / 2,
        Math.min(from, to),
        barWidth,
        Math.max(Math.abs(to - from), 1),
      );
    }
  }

  /** A label on a colored chip, one line per entry, its box from `top` down. */
  private drawChip(
    context: CanvasRenderingContext2D,
    lines: string[],
    center: number,
    top: number,
    color: string,
  ): void {
    context.save();
    context.setLineDash([]);
    context.font = LABEL_FONT;
    context.textBaseline = 'middle';
    context.textAlign = 'center';
    const width =
      Math.max(...lines.map((line) => context.measureText(line).width)) +
      2 * LABEL_PAD;
    const height = lines.length * LABEL_LINE + LABEL_PAD;
    context.fillStyle = color;
    context.beginPath();
    context.roundRect(center - width / 2, top, width, height, 3);
    context.fill();
    context.fillStyle = contrastText(color);
    lines.forEach((line, index) =>
      context.fillText(
        line,
        center,
        top + LABEL_PAD / 2 + (index + 0.5) * LABEL_LINE,
      ),
    );
    context.restore();
  }

  private formatPrice(price: number): string {
    return (
      this.params?.series.priceFormatter().format(price) ?? String(price)
    ).trim();
  }

  private barsBetween(a: ChartDrawing['points'][number], b: typeof a): number {
    const { times, barSeconds, skipWeekends } = this.state;
    const from = timeToLogical(times, a.time, barSeconds, skipWeekends);
    const to = timeToLogical(times, b.time, barSeconds, skipWeekends);
    return from === null || to === null ? 0 : Math.round(to - from);
  }

  private drawMeasure(
    context: CanvasRenderingContext2D,
    drawing: ChartDrawing,
    a: Px,
    b: Px | undefined,
  ): void {
    const [first, second] = drawing.points;
    if (!b || !first || !second) return;
    const stats = measureStats(first, second, this.barsBetween(first, second));
    const color = stats.change >= 0 ? UP_COLOR : DOWN_COLOR;
    const left = Math.min(a.x, b.x);
    const top = Math.min(a.y, b.y);
    context.fillStyle = withOpacity(color, ZONE_OPACITY);
    context.fillRect(left, top, Math.abs(b.x - a.x), Math.abs(b.y - a.y));
    context.strokeStyle = color;
    context.lineWidth = 1;
    context.setLineDash([]);
    const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const arrows: [Px, Px][] = [
      [
        { x: a.x, y: middle.y },
        { x: b.x, y: middle.y },
      ],
      [
        { x: middle.x, y: a.y },
        { x: middle.x, y: b.y },
      ],
    ];
    for (const [from, tip] of arrows) {
      strokePath(context, [from, tip]);
      context.stroke();
      if (distance(from, tip) < 12) continue;
      const [wingA, wingB] = arrowHead(from, tip, 7);
      strokePath(context, [wingA, tip, wingB]);
      context.stroke();
    }
    const lines = measureLines(
      stats,
      (price) => this.formatPrice(price),
      this.state.measureBars,
    );
    const height = lines.length * LABEL_LINE + LABEL_PAD;
    const above = stats.change >= 0;
    this.drawChip(
      context,
      lines,
      middle.x,
      above ? top - height - 4 : top + Math.abs(b.y - a.y) + 4,
      color,
    );
  }

  /** Corners of the zone between the entry's level and another price's, in pixels. */
  private zone(entry: Px, target: Px, y: number): Px[] {
    return [
      { x: entry.x, y: entry.y },
      { x: target.x, y: entry.y },
      { x: target.x, y },
      { x: entry.x, y },
    ];
  }

  private drawPosition(
    context: CanvasRenderingContext2D,
    drawing: ChartDrawing,
    [entry, target, stop]: Px[],
  ): void {
    if (!entry || !target || !stop) return;
    const stats = positionStats(drawing.points);
    const zones: { y: number; color: string; kind: 'target' | 'stop' }[] = [
      { y: target.y, color: UP_COLOR, kind: 'target' },
      { y: stop.y, color: DOWN_COLOR, kind: 'stop' },
    ];
    context.lineWidth = 1;
    context.setLineDash([]);
    zones.forEach(({ y, color, kind }) => {
      strokePath(context, this.zone(entry, target, y), true);
      context.fillStyle = withOpacity(color, ZONE_OPACITY);
      context.fill();
      context.strokeStyle = color;
      strokePath(context, [
        { x: entry.x, y },
        { x: target.x, y },
      ]);
      context.stroke();
      const price = drawing.points[kind === 'target' ? 1 : 2]?.price ?? 0;
      const percent =
        kind === 'target' ? stats.rewardPercent : stats.riskPercent;
      // Outside the zone, on the far side of its line.
      const outside = y < entry.y ? -1 : 1;
      this.drawChip(
        context,
        [`${this.formatPrice(price)} (${percent.toFixed(2)}%)`],
        (entry.x + target.x) / 2,
        outside < 0 ? y - LABEL_LINE - LABEL_PAD - 4 : y + 4,
        color,
      );
    });
    context.strokeStyle = withOpacity('#787b86', 100);
    strokePath(context, [entry, { x: target.x, y: entry.y }]);
    context.stroke();
    // The ratio sits on the entry line, on the side of the target.
    const toTarget = target.y < entry.y ? -1 : 1;
    this.drawChip(
      context,
      [`R:R ${stats.ratio.toFixed(2)}`],
      (entry.x + target.x) / 2,
      toTarget < 0 ? entry.y - LABEL_LINE - LABEL_PAD - 2 : entry.y + 2,
      '#787b86',
    );
  }

  /** Measures the text of a line and finds its place; null without a text. */
  private placeLineText(
    context: CanvasRenderingContext2D,
    { drawing, points }: Projected,
    size: { width: number; height: number },
  ): LineText | null {
    const { style } = drawing;
    const label = drawing.text.replace(/\s+/g, ' ').trim();
    const run =
      label && hasLineText(drawing.kind)
        ? lineTextRun(drawing, points, size)
        : null;
    if (!run) return null;
    const font = `${style.italic ? 'italic ' : ''}${style.bold ? 'bold ' : ''}${style.fontSize}px ${FONT_FAMILY}`;
    context.save();
    context.font = font;
    const width = context.measureText(label).width;
    context.restore();
    const inset =
      LINE_TEXT_INSET +
      (drawing.kind === 'arrow' ? arrowHeadSize(style.width) : 0);
    return {
      label,
      font,
      width,
      origin: run.from,
      angle: Math.atan2(run.to.y - run.from.y, run.to.x - run.from.x),
      start: textStart(run, width, inset),
    };
  }

  /** Keeps what is drawn next out of the text, so a line never crosses it out. */
  private cutOutText(
    context: CanvasRenderingContext2D,
    { style }: ChartDrawing,
    text: LineText,
    { width, height }: { width: number; height: number },
  ): void {
    const half = style.fontSize * 0.6;
    const area = new Path2D();
    area.rect(0, 0, width, height);
    const hole = new Path2D();
    hole.rect(
      text.start - LINE_TEXT_GAP,
      -half,
      text.width + 2 * LINE_TEXT_GAP,
      2 * half,
    );
    area.addPath(
      hole,
      new DOMMatrix()
        .translate(text.origin.x, text.origin.y)
        .rotate((text.angle * 180) / Math.PI),
    );
    context.clip(area, 'evenodd');
  }

  private drawLineText(
    context: CanvasRenderingContext2D,
    { style }: ChartDrawing,
    text: LineText,
  ): void {
    const offset = style.width / 2 + LINE_TEXT_GAP;
    const { baseline, y } = textPlacement(style.textPosition, offset);
    context.save();
    context.translate(text.origin.x, text.origin.y);
    context.rotate(text.angle);
    context.font = text.font;
    context.textBaseline = baseline;
    context.fillStyle = withOpacity(
      style.textColor ?? style.color,
      style.opacity,
    );
    context.fillText(text.label, text.start, y);
    context.restore();
  }

  private drawArrow(context: CanvasRenderingContext2D, points: Px[]): void {
    const [from, tip] = points;
    if (!from || !tip) return;
    strokePath(context, [from, tip]);
    context.stroke();
    const [left, right] = arrowHead(
      from,
      tip,
      arrowHeadSize(context.lineWidth),
    );
    context.setLineDash([]);
    strokePath(context, [left, tip, right]);
    context.stroke();
  }

  private drawChannel(
    context: CanvasRenderingContext2D,
    drawing: ChartDrawing,
    [a, b, c]: (Px | undefined)[],
    cutOutText?: () => void,
  ): void {
    if (!a || !b) return;
    const lines = channelLines(a, b, c ?? a);
    if (drawing.style.fill && c) {
      strokePath(
        context,
        [...lines.base, ...[...lines.parallel].reverse()],
        true,
      );
      fillCurrentPath(context, drawing.style);
    }
    strokePath(context, lines.base);
    context.stroke();
    if (!c) return;
    strokePath(context, lines.parallel);
    context.stroke();
    context.save();
    cutOutText?.();
    context.lineWidth = 1;
    context.setLineDash([4, 4]);
    strokePath(context, lines.middle);
    context.stroke();
    context.restore();
  }

  private drawText(
    context: CanvasRenderingContext2D,
    drawing: ChartDrawing,
    anchor: Px,
  ): void {
    const { fontSize } = drawing.style;
    const lines = (drawing.text || ' ').split('\n');
    const lineHeight = fontSize * 1.25;
    context.font = `${fontSize}px ${FONT_FAMILY}`;
    context.textBaseline = 'top';
    let textWidth = 0;
    lines.forEach((line, index) => {
      context.fillText(line, anchor.x, anchor.y + index * lineHeight);
      textWidth = Math.max(textWidth, context.measureText(line).width);
    });
    this.textBoxes.set(drawing.id, {
      a: anchor,
      b: { x: anchor.x + textWidth, y: anchor.y + lines.length * lineHeight },
    });
  }

  private drawFib(
    context: CanvasRenderingContext2D,
    drawing: ChartDrawing,
    start: Px,
    end: Px | undefined,
  ): void {
    const [first, second] = drawing.points;
    if (!end || !first || !second) return;
    const left = Math.min(start.x, end.x);
    const right = Math.max(start.x, end.x);
    const levels = fibLevels(first.price, second.price).flatMap((level) => {
      const y = this.priceToY(level.price);
      return y === null ? [] : [{ ...level, y }];
    });
    levels.forEach((level, index) => {
      const color = FIB_COLORS[level.level] ?? drawing.style.color;
      const next = levels[index + 1];
      if (drawing.style.fill && next) {
        context.save();
        context.globalAlpha = drawing.style.fillOpacity / 100 / 1.5;
        context.fillStyle = FIB_COLORS[next.level] ?? color;
        context.fillRect(left, level.y, right - left, next.y - level.y);
        context.restore();
      }
      context.strokeStyle = color;
      strokePath(context, [
        { x: left, y: level.y },
        { x: right, y: level.y },
      ]);
      context.stroke();
      context.fillStyle = color;
      context.font = `11px ${FONT_FAMILY}`;
      context.textAlign = 'right';
      context.textBaseline = 'middle';
      const price = this.params?.series.priceFormatter().format(level.price);
      context.fillText(`${level.level} (${price ?? ''})`, left - 6, level.y);
    });
    context.strokeStyle = drawing.style.color;
    context.lineWidth = 1;
    context.setLineDash([4, 4]);
    strokePath(context, [start, end]);
    context.stroke();
  }

  /** The levels of an extension run from the leftmost point to the right edge. */
  private drawFibExtension(
    context: CanvasRenderingContext2D,
    drawing: ChartDrawing,
    points: Px[],
    width: number,
  ): void {
    const [a, b, c] = points;
    const [first, second, third] = drawing.points;
    if (!a || !b || !c || !first || !second || !third) return;
    const left = Math.min(a.x, b.x, c.x);
    const right = Math.max(width, left);
    const levels = fibExtensionLevels(
      first.price,
      second.price,
      third.price,
    ).flatMap((level) => {
      const y = this.priceToY(level.price);
      return y === null ? [] : [{ ...level, y }];
    });
    levels.forEach((level, index) => {
      const color = FIB_COLORS[level.level] ?? drawing.style.color;
      const next = levels[index + 1];
      if (drawing.style.fill && next) {
        context.save();
        context.globalAlpha = drawing.style.fillOpacity / 100 / 1.5;
        context.fillStyle = FIB_COLORS[next.level] ?? color;
        context.fillRect(left, level.y, right - left, next.y - level.y);
        context.restore();
      }
      context.strokeStyle = color;
      strokePath(context, [
        { x: left, y: level.y },
        { x: right, y: level.y },
      ]);
      context.stroke();
      context.fillStyle = color;
      context.font = `11px ${FONT_FAMILY}`;
      context.textAlign = 'left';
      context.textBaseline = 'bottom';
      const price = this.params?.series.priceFormatter().format(level.price);
      context.fillText(
        `${level.level} (${price ?? ''})`,
        left + 4,
        level.y - 2,
      );
    });
    context.strokeStyle = drawing.style.color;
    context.lineWidth = 1;
    context.setLineDash([4, 4]);
    strokePath(context, [a, b, c]);
    context.stroke();
  }

  private drawPitchfork(
    context: CanvasRenderingContext2D,
    drawing: ChartDrawing,
    points: Px[],
    width: number,
  ): void {
    const [a, b, c] = points;
    if (!a || !b || !c) return;
    const lines = pitchforkLines(a, b, c, width);
    if (drawing.style.fill) {
      context.save();
      context.globalAlpha = drawing.style.fillOpacity / 100;
      context.fillStyle = drawing.style.fillColor ?? drawing.style.color;
      strokePath(
        context,
        [...lines.first, ...[...lines.second].reverse()],
        true,
      );
      context.fill();
      context.restore();
    }
    [lines.median, lines.first, lines.second].forEach((line) => {
      strokePath(context, [...line]);
      context.stroke();
    });
    context.lineWidth = 1;
    context.setLineDash([4, 4]);
    strokePath(context, [b, c]);
    context.stroke();
  }

  private drawHandles(
    context: CanvasRenderingContext2D,
    { drawing, points }: Projected,
    text: LineText | null,
  ): void {
    const { textAlign, textPosition } = drawing.style;
    // A text in the middle of the line takes the place of the circle.
    const covered = text && textPosition === 'on' && textAlign === 'center';
    // A line still being drawn has no circle yet.
    const middle =
      drawing !== this.state.preview && !covered
        ? middleMark(drawing.kind, points)
        : null;
    const spots: (Px & Pick<Handle, 'shape'> & MarkLook)[] = drawingHandles(
      drawing.kind,
      points,
    ).map((handle) => ({
      ...handle,
      radius: HANDLE_RADIUS,
      color: HANDLE_COLOR,
    }));
    const { color, opacity, width } = drawing.style;
    if (middle)
      spots.push({
        ...middle,
        shape: 'circle',
        // A thick line would otherwise swallow a circle of its own color.
        radius: Math.max(MIDDLE_RADIUS, width / 2 + 1),
        color: withOpacity(color, opacity),
      });
    context.save();
    context.setLineDash([]);
    context.lineWidth = 1.5;
    // Only its full opacity matters, for the cut-out below.
    context.fillStyle = '#000000';
    spots.forEach(({ x, y, shape, radius, color: stroke }) => {
      context.strokeStyle = stroke;
      context.beginPath();
      if (shape === 'circle') context.arc(x, y, radius, 0, Math.PI * 2);
      else context.roundRect(x - radius, y - radius, 2 * radius, 2 * radius, 2);
      // Cuts the drawing out of the circle, so the chart below shows through.
      // Drawings have a canvas of their own, above the candles.
      context.globalCompositeOperation = 'destination-out';
      context.fill();
      context.globalCompositeOperation = 'source-over';
      context.stroke();
    });
    context.restore();
  }

  /** Closed outline of an area shape, in pixels. */
  private outline(drawing: ChartDrawing, points: Px[]): Px[] {
    const [a, b] = points;
    if (!a) return [];
    switch (drawing.kind) {
      case 'rectangle':
        if (!b) return [];
        return [a, { x: b.x, y: a.y }, b, { x: a.x, y: b.y }];
      case 'arrowUp':
        return markerPolygon(a, -1);
      case 'arrowDown':
        return markerPolygon(a, 1);
      default:
        return points;
    }
  }

  private hitDistance(
    { drawing, points }: Projected,
    cursor: Px,
  ): number | null {
    const [a, b, c] = points;
    if (!a) return null;
    const near = (gap: number) => (gap <= HIT_TOLERANCE ? gap : null);
    switch (drawing.kind) {
      case 'hline':
        return near(Math.abs(cursor.y - a.y));
      case 'hray':
        return near(Math.max(Math.abs(cursor.y - a.y), a.x - cursor.x));
      case 'vline':
        return near(Math.abs(cursor.x - a.x));
      case 'trend':
      case 'path':
      case 'brush':
      case 'arrow':
        return near(distanceToPolyline(cursor, points));
      case 'fibExtension':
        return this.fibExtensionHit(drawing, points, cursor);
      case 'pitchfork': {
        if (!b || !c) return null;
        const lines = pitchforkLines(
          a,
          b,
          c,
          this.params?.chart.timeScale().width() ?? 0,
        );
        const area = [...lines.first, ...[...lines.second].reverse()];
        if (drawing.style.fill && pointInPolygon(cursor, area)) return 0;
        return near(
          Math.min(
            ...[lines.median, lines.first, lines.second].map((line) =>
              distanceToPolyline(cursor, [...line]),
            ),
          ),
        );
      }
      case 'rectangle':
      case 'triangle': {
        const outline = this.outline(drawing, points);
        if (drawing.style.fill && pointInPolygon(cursor, outline)) return 0;
        return near(distanceToPolyline(cursor, outline, true));
      }
      case 'circle': {
        if (!b) return null;
        const fromCenter = distance(cursor, a);
        const radius = distance(a, b);
        if (drawing.style.fill && fromCenter <= radius) return 0;
        return near(Math.abs(fromCenter - radius));
      }
      case 'channel': {
        if (!b || !c) return null;
        const lines = channelLines(a, b, c);
        const area = [...lines.base, ...[...lines.parallel].reverse()];
        if (drawing.style.fill && pointInPolygon(cursor, area)) return 0;
        return near(
          Math.min(
            distanceToPolyline(cursor, lines.base),
            distanceToPolyline(cursor, lines.parallel),
          ),
        );
      }
      case 'arrowUp':
      case 'arrowDown':
        return pointInPolygon(cursor, this.outline(drawing, points)) ? 0 : null;
      case 'text': {
        const box = this.textBoxes.get(drawing.id);
        if (!box) return null;
        const inside =
          cursor.x >= box.a.x &&
          cursor.x <= box.b.x &&
          cursor.y >= box.a.y &&
          cursor.y <= box.b.y;
        return inside ? 0 : null;
      }
      case 'fib':
        return this.fibHit(drawing, a, b, cursor);
      case 'barsPattern': {
        const { bars, spacing } = this.patternBars({ drawing, points });
        if (isLineMode(drawing.style.barsMode))
          return near(
            distanceToPolyline(
              cursor,
              bars.map(({ x, from }) => ({ x, y: from })),
            ),
          );
        // The whole column of a bar counts, so the gaps between bars grab too.
        const gaps = bars.map(({ x, from, to }) =>
          Math.max(
            Math.abs(cursor.x - x) - spacing / 2,
            Math.min(from, to) - cursor.y,
            cursor.y - Math.max(from, to),
            0,
          ),
        );
        return near(
          gaps.reduce((least, gap) => Math.min(least, gap), Infinity),
        );
      }
      case 'measure': {
        if (!b) return null;
        const area = [a, { x: b.x, y: a.y }, b, { x: a.x, y: b.y }];
        return pointInPolygon(cursor, area)
          ? 0
          : near(distanceToPolyline(cursor, area, true));
      }
      case 'long':
      case 'short': {
        if (!b || !c) return null;
        const gaps = [b.y, c.y].map((y) => {
          const area = this.zone(a, b, y);
          return pointInPolygon(cursor, area)
            ? 0
            : distanceToPolyline(cursor, area, true);
        });
        return near(Math.min(...gaps));
      }
    }
  }

  private fibExtensionHit(
    drawing: ChartDrawing,
    [a, b, c]: Px[],
    cursor: Px,
  ): number | null {
    const [first, second, third] = drawing.points;
    if (!a || !b || !c || !first || !second || !third) return null;
    const left = Math.min(a.x, b.x, c.x);
    if (cursor.x < left - HIT_TOLERANCE) return null;
    const ys = fibExtensionLevels(
      first.price,
      second.price,
      third.price,
    ).flatMap((level) => {
      const y = this.priceToY(level.price);
      return y === null ? [] : [y];
    });
    const gap = Math.min(...ys.map((y) => Math.abs(cursor.y - y)));
    if (
      drawing.style.fill &&
      cursor.y >= Math.min(...ys) &&
      cursor.y <= Math.max(...ys)
    )
      return Math.min(gap, HIT_TOLERANCE);
    return gap <= HIT_TOLERANCE ? gap : null;
  }

  private fibHit(
    drawing: ChartDrawing,
    start: Px,
    end: Px | undefined,
    cursor: Px,
  ): number | null {
    const [first, second] = drawing.points;
    if (!end || !first || !second) return null;
    const left = Math.min(start.x, end.x);
    const right = Math.max(start.x, end.x);
    if (cursor.x < left - HIT_TOLERANCE || cursor.x > right + HIT_TOLERANCE)
      return null;
    const ys = fibLevels(first.price, second.price).flatMap((level) => {
      const y = this.priceToY(level.price);
      return y === null ? [] : [y];
    });
    const gap = Math.min(...ys.map((y) => Math.abs(cursor.y - y)));
    if (
      drawing.style.fill &&
      cursor.y >= Math.min(...ys) &&
      cursor.y <= Math.max(...ys)
    )
      return Math.min(gap, HIT_TOLERANCE);
    return gap <= HIT_TOLERANCE ? gap : null;
  }
}
