import type { ChartExtensions } from '../core/types';
import { DrawingsPrimitive } from './DrawingsPrimitive';
import type { ChartDrawing } from './model';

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
}

export interface DrawingsFeatureOptions {
  extensions: Pick<
    ChartExtensions,
    'attachPrimitive' | 'candles' | 'onCandles'
  >;
  state(): DrawingsContext;
  /** Builds the primitive; replaceable in tests. */
  createPrimitive?(): DrawingsPrimitive;
}

/**
 * Drawings on the main pane: the host's list drawn over the candles, the selected one with its
 * handles, and the hit test that tells which drawing is under a point. Nothing is attached or
 * listened to until `sync(true)`.
 */
export class DrawingsFeature {
  private primitive: DrawingsPrimitive | null = null;
  private detach: (() => void) | null = null;
  private drawings: readonly ChartDrawing[] = [];
  private selected: string | null = null;

  constructor(private readonly options: DrawingsFeatureOptions) {}

  /** Attaches or detaches the primitive; the same state twice does nothing. */
  sync(enabled: boolean): void {
    if (enabled === (this.primitive !== null)) return;
    if (!enabled) {
      this.detach?.();
      this.detach = null;
      this.primitive = null;
      return;
    }
    const { extensions } = this.options;
    const primitive = (this.options.createPrimitive ?? defaultPrimitive)();
    this.primitive = primitive;
    const detachPrimitive = extensions.attachPrimitive(primitive);
    // A new tick keeps the bar times; any other change of the bars may move them.
    const stopCandles = extensions.onCandles((candles, kind) => {
      if (kind !== 'tick') this.setTimes(candles);
    });
    this.detach = () => {
      stopCandles();
      detachPrimitive();
    };
    this.setTimes(extensions.candles());
    this.refresh();
    primitive.update({ drawings: this.drawings, selectedId: this.selected });
  }

  setDrawings(drawings: readonly ChartDrawing[]): void {
    this.drawings = drawings;
    this.primitive?.update({ drawings });
  }

  setSelected(id: string | null): void {
    this.selected = id;
    this.primitive?.update({ selectedId: id });
  }

  /** The bar length and the weekends again, after the timeframe or the display changed. */
  refresh(): void {
    const { barSeconds, skipWeekends } = this.options.state();
    this.primitive?.update({ barSeconds, skipWeekends });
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
