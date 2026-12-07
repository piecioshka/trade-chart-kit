import type { ChartExtensions } from '../core/types';
import type { ChartPalette } from '../palette';
import type { ChartType } from '../types';
import { FootprintPrimitive } from './FootprintPrimitive';
import type { FootprintBar } from './types';

/** Bar width for the volume footprint, enough for "1.2K×340" in a row. */
export const FOOTPRINT_SPACING = 90;

/** What the feature reads from the core at the moment it needs it. */
export interface FootprintContext {
  chartType: ChartType;
  priceVisible: boolean;
  precision: number;
  palette: ChartPalette;
}

export interface FootprintFeatureOptions {
  extensions: Pick<ChartExtensions, 'attachPrimitive' | 'candles' | 'chart'>;
  state(): FootprintContext;
  /** Builds the primitive; replaceable in tests. */
  createPrimitive?(): FootprintPrimitive;
}

/**
 * The volume footprint chart type: the host's live bars drawn over the candles while the chart
 * type is `footprint` and the price is visible, with wide bars for the numbers. Nothing is
 * attached, and the bar spacing is left alone, until `sync(true)`; the core calls `refresh()`
 * on each change of the bars, the precision, the palette, the chart type and the price.
 */
export class FootprintFeature {
  private primitive: FootprintPrimitive | null = null;
  private detach: (() => void) | null = null;
  private bars: readonly FootprintBar[] = [];
  private spacingBefore: number | null = null;

  constructor(private readonly options: FootprintFeatureOptions) {}

  /** Attaches or detaches the primitive; the same state twice does nothing. */
  sync(enabled: boolean): void {
    if (enabled === (this.primitive !== null)) return;
    if (enabled) this.attach();
    else this.release();
  }

  /** The host's bars, newest last; nothing is drawn while the feature is off. */
  setBars(bars: readonly FootprintBar[]): void {
    this.bars = bars;
    this.primitive?.update({ bars });
  }

  /** Reads the chart's state again: the candles, the tick, the colors, the visibility, the spacing. */
  refresh(): void {
    const primitive = this.primitive;
    if (!primitive) return;
    const { chartType, priceVisible, precision, palette } =
      this.options.state();
    const footprint = chartType === 'footprint';
    primitive.update({
      candles: this.options.extensions.candles(),
      tick: 10 ** -precision,
      background: palette.background,
      text: palette.text,
      up: palette.up,
      down: palette.down,
      visible: footprint && priceVisible,
    });
    this.syncSpacing(footprint);
  }

  /**
   * Footprint cells need room for their numbers; other types get back the spacing they had.
   * The offset counts bars, so wide bars would push the newest one far left.
   */
  private syncSpacing(footprint: boolean): void {
    const timeScale = this.options.extensions.chart.timeScale();
    if (footprint && this.spacingBefore === null) {
      this.spacingBefore = timeScale.options().barSpacing;
      timeScale.applyOptions({ barSpacing: FOOTPRINT_SPACING });
      timeScale.scrollToPosition(2, false);
    } else if (!footprint && this.spacingBefore !== null) {
      timeScale.applyOptions({ barSpacing: this.spacingBefore });
      this.spacingBefore = null;
    }
  }

  private release(): void {
    this.syncSpacing(false);
    this.detach?.();
    this.detach = null;
    this.primitive = null;
  }

  private attach(): void {
    const primitive = (this.options.createPrimitive ?? defaultPrimitive)();
    this.primitive = primitive;
    this.detach = this.options.extensions.attachPrimitive(primitive);
    primitive.update({ bars: this.bars });
    this.refresh();
  }
}

const defaultPrimitive = (): FootprintPrimitive => new FootprintPrimitive();
