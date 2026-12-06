import type {
  IChartApiBase,
  IPanePrimitive,
  IPrimitivePaneView,
  ISeriesPrimitive,
  SeriesAttachedParameter,
  Time,
} from 'lightweight-charts';
import { dashPattern } from '../render/dash';
import type { LineDash } from '../types';
import { toTime } from '../time/time';
import { ticksKey, timeTicks, type TimeTick } from '../time/timeTicks';

/** Pixels a label needs with the space around it. */
const LABEL_WIDTH = 60;
const LABEL_GAP = 8;
/** The scale's border and tick marks above the text. */
const TEXT_TOP = 6;

interface TimeLabelsState {
  times: readonly number[];
  barSeconds: number;
  skipWeekends: boolean;
  /** IANA time zone the labels are written in. */
  timeZone: string;
  months: readonly string[];
  grid: { visible: boolean; dash: LineDash };
  gridColor: string;
}

/**
 * Labels of the time scale, also right of the newest bar, where the library's
 * own (blank here) never reach. `grid` draws the vertical lines that go with
 * them, as the library's would stand at its own labels.
 */
export class TimeLabels implements ISeriesPrimitive<Time> {
  private params: SeriesAttachedParameter<Time> | null = null;
  private state: TimeLabelsState = {
    times: [],
    barSeconds: 3600,
    skipWeekends: false,
    timeZone: 'UTC',
    months: [],
    grid: { visible: false, dash: 'solid' },
    gridColor: 'transparent',
  };
  private key = '';
  private ticks: TimeTick[] = [];
  private readonly views: readonly IPrimitivePaneView[] = [
    {
      zOrder: () => 'normal',
      renderer: () => ({
        draw: (target) =>
          target.useMediaCoordinateSpace(({ context, mediaSize }) =>
            this.drawLabels(context, mediaSize.width),
          ),
      }),
    },
  ];
  private readonly gridViews: readonly IPrimitivePaneView[] = [
    {
      zOrder: () => 'bottom',
      renderer: () => ({
        draw: (target) =>
          target.useMediaCoordinateSpace(({ context, mediaSize }) =>
            this.drawGrid(context, mediaSize.width, mediaSize.height),
          ),
      }),
    },
  ];
  /** Panes that have the grid already. */
  private readonly panes = new WeakSet<object>();

  attached(params: SeriesAttachedParameter<Time>): void {
    this.params = params;
  }

  detached(): void {
    this.params = null;
  }

  update(patch: Partial<TimeLabelsState>): void {
    this.state = { ...this.state, ...patch };
    this.params?.requestUpdate();
  }

  /** Vertical lines for panes added since the last call. */
  addGrid(chart: IChartApiBase<Time>): void {
    chart.panes().forEach((pane) => {
      if (this.panes.has(pane)) return;
      this.panes.add(pane);
      const grid: IPanePrimitive<Time> = { paneViews: () => this.gridViews };
      pane.attachPrimitive(grid);
    });
  }

  timeAxisPaneViews(): readonly IPrimitivePaneView[] {
    return this.views;
  }

  private visible(width: number): { x: number; tick: TimeTick }[] {
    const timeScale = this.params?.chart.timeScale();
    const range = timeScale?.getVisibleLogicalRange();
    if (!timeScale || !range) return [];
    const input = {
      ...this.state,
      from: range.from,
      to: range.to,
      fits: Math.floor(width / LABEL_WIDTH),
    };
    const key = ticksKey(input);
    if (key !== this.key) {
      this.key = key;
      this.ticks = timeTicks(input);
    }
    const last = this.state.times.length - 1;
    const newest = timeScale.timeToCoordinate(
      toTime(this.state.times[last] ?? 0),
    );
    if (newest === null) return [];
    const { barSpacing } = timeScale.options();
    return this.ticks.map((tick) => ({
      tick,
      x: newest + (tick.logical - last) * barSpacing,
    }));
  }

  private drawLabels(context: CanvasRenderingContext2D, width: number): void {
    const { chart } = this.params ?? {};
    if (!chart) return;
    const { fontSize, fontFamily, textColor } = chart.options().layout;
    const ticks = this.visible(width);
    const top = Math.max(...ticks.map(({ tick }) => tick.rank));
    context.fillStyle = textColor;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    const taken: { left: number; right: number }[] = [];
    // The important ones first: they push out those too close to them.
    [...ticks]
      .sort((a, b) => b.tick.rank - a.tick.rank)
      .forEach(({ x, tick }) => {
        const weight = tick.rank === top ? 'bold ' : '';
        context.font = `${weight}${fontSize}px ${fontFamily}`;
        const half = context.measureText(tick.text).width / 2;
        const left = x - half;
        const right = x + half;
        if (left < 0 || right > width) return;
        if (
          taken.some(
            (label) =>
              left < label.right + LABEL_GAP && right > label.left - LABEL_GAP,
          )
        )
          return;
        taken.push({ left, right });
        context.fillText(tick.text, x, TEXT_TOP + fontSize / 4 + fontSize / 2);
      });
  }

  private drawGrid(
    context: CanvasRenderingContext2D,
    width: number,
    height: number,
  ): void {
    const { grid, gridColor } = this.state;
    if (!grid.visible) return;
    context.strokeStyle = gridColor;
    context.lineWidth = 1;
    context.setLineDash(dashPattern(grid.dash, 1));
    context.beginPath();
    this.visible(width).forEach(({ x }) => {
      context.moveTo(Math.round(x) + 0.5, 0);
      context.lineTo(Math.round(x) + 0.5, height);
    });
    context.stroke();
    context.setLineDash([]);
  }
}
