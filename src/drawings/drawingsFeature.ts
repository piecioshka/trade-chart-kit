import type { ChartExtensions, TradeChartEvents } from '../core/types';
import {
  DrawingTools,
  type DrawingToolsOptions,
  type Tool,
} from './drawingTools';
import { DrawingsPrimitive } from './DrawingsPrimitive';
import type { ChartDrawing, DrawingKind } from './model';

/** What the feature reads from the core at the moment it needs it. */
export interface DrawingsContext {
  /** Length of a bar in seconds. */
  barSeconds: number;
  /** Weekend bars are hidden, so times past the newest bar skip them too. */
  skipWeekends: boolean;
  /** Height of the main pane in pixels. */
  paneHeight: number;
  /** Width of the plot area in pixels, without the price scale. */
  paneWidth: number;
  /** The drawing magnet; Cmd or Ctrl held turns it the other way around. */
  magnet: boolean;
  /** How a measurement counts bars; `{count}` stands for the number. */
  measureBars: string;
}

export interface DrawingsFeatureOptions {
  extensions: Pick<ChartExtensions, 'attachPrimitive' | 'onCandles'> &
    DrawingToolsOptions['extensions'];
  events(): TradeChartEvents;
  state(): DrawingsContext;
  /** Whether alert lines take presses (`alertInput()`) has changed. */
  alertInputChanged?(): void;
  /** Builds the primitive; replaceable in tests. */
  createPrimitive?(): DrawingsPrimitive;
}

/**
 * Drawings on the main pane: the host's list drawn over the candles, the selected one with its
 * handles, the hit test that tells which drawing is under a point, and the tools that place,
 * select and drag them. The pointer handlers are registered when the feature is created, so
 * they run before any handler of the host; nothing is attached and every handler does nothing
 * until `sync(true)`.
 */
export class DrawingsFeature {
  private primitive: DrawingsPrimitive | null = null;
  private detach: (() => void) | null = null;
  private drawings: readonly ChartDrawing[] = [];
  private selected: string | null = null;
  private readonly tools: DrawingTools;

  constructor(private readonly options: DrawingsFeatureOptions) {
    this.tools = new DrawingTools({
      extensions: options.extensions,
      events: () => options.events(),
      state: () => options.state(),
      primitive: () => this.primitive,
      drawings: () => this.drawings,
      keepDrawings: (drawings) => this.setDrawings(drawings),
      alertInputChanged: () => options.alertInputChanged?.(),
    });
  }

  /** Attaches or detaches the primitive; the same state twice does nothing. */
  sync(enabled: boolean): void {
    if (enabled === (this.primitive !== null)) return;
    if (enabled) this.attach();
    else this.release();
    this.tools.syncAlertInput();
  }

  private release(): void {
    this.tools.reset();
    this.detach?.();
    this.detach = null;
    this.primitive = null;
  }

  private attach(): void {
    const { extensions } = this.options;
    const primitive = (this.options.createPrimitive ?? defaultPrimitive)();
    this.primitive = primitive;
    const detachPrimitive = extensions.attachPrimitive(primitive);
    // A new tick keeps the bar times; any other change of the bars may move them.
    const stopCandles = extensions.onCandles((candles, kind) => {
      if (kind !== 'tick') this.setTimes(candles);
      // A measurement taken on the old prices would stay on screen.
      if (kind === 'reset') this.tools.clearMeasure();
    });
    this.detach = () => {
      stopCandles();
      detachPrimitive();
    };
    this.setTimes(extensions.candles());
    this.refresh();
    primitive.update({
      drawings: this.drawings,
      selectedId: this.selected,
      interactive: this.tools.currentTool() === 'cursor',
    });
  }

  /** The host's list; during a drag the dragged drawing stays where the pointer has it. */
  setDrawings(drawings: readonly ChartDrawing[]): void {
    this.drawings = drawings;
    if (!this.tools.isDragging()) this.primitive?.update({ drawings });
  }

  /** Changing the tool drops the points placed so far. */
  setTool(tool: Tool): void {
    this.tools.setTool(tool);
  }

  /** Ends an open path (Enter); with fewer than two points it does nothing. */
  finishPending(): void {
    this.tools.finishPending();
  }

  /** Drops the points placed so far. */
  cancelPending(): void {
    this.tools.cancelPending();
  }

  /** Removes the measurement and drops the pending points, as Esc on the chart does. */
  cancelInteraction(): void {
    this.tools.cancelInteraction();
  }

  /** Removes the measurement, after the timeframe changed say. */
  clearMeasure(): void {
    this.tools.clearMeasure();
  }

  /** Whether alert lines take presses: with the cursor and no measurement following. */
  alertInput(): boolean {
    return this.tools.alertInput();
  }

  /** A one-point line where the pointer is; false when the pointer is not over the chart. */
  drawAtPointer(kind: DrawingKind): boolean {
    return this.tools.drawAtPointer(kind);
  }

  setSelected(id: string | null): void {
    this.selected = id;
    this.primitive?.update({ selectedId: id });
  }

  /** The bar length, the weekends and the texts again, after any of them changed. */
  refresh(): void {
    const { barSeconds, skipWeekends, measureBars } = this.options.state();
    this.primitive?.update({ barSeconds, skipWeekends, measureBars });
  }

  /**
   * The drawing at a point of the main pane, or null: also while the feature is off, and
   * outside the plot area of the main pane.
   */
  drawingAt(x: number, y: number): string | null {
    const { paneHeight, paneWidth } = this.options.state();
    if (!this.primitive || x < 0 || x > paneWidth) return null;
    if (y < 0 || y >= paneHeight) return null;
    return this.primitive.hitTest(x, y)?.externalId ?? null;
  }

  private setTimes(candles: readonly { time: number }[]): void {
    this.primitive?.update({ times: candles.map((candle) => candle.time) });
  }
}

const defaultPrimitive = (): DrawingsPrimitive => new DrawingsPrimitive();
