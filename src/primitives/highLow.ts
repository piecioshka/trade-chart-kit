import {
  LineStyle,
  type CreatePriceLineOptions,
  type IPrimitivePaneRenderer,
  type IPrimitivePaneView,
  type IPriceLine,
  type ISeriesApi,
  type ISeriesPrimitive,
  type LineWidth,
  type SeriesAttachedParameter,
  type SeriesType,
  type Time,
} from 'lightweight-charts';
import type { Candle, HighLowRange } from '../types';
import { contrastText } from '../palette';

type RenderTarget = Parameters<IPrimitivePaneRenderer['draw']>[0];

/** Bar indexes in view, as lightweight-charts reports them (fractional at the edges). */
export interface LogicalRange {
  from: number;
  to: number;
}

/** The bars a logical range covers, partly shown edge bars included. */
export function barsInRange(
  candles: readonly Candle[],
  range: LogicalRange | null,
): readonly Candle[] {
  if (!range) return candles;
  const from = Math.max(0, Math.floor(range.from));
  const to = Math.min(candles.length - 1, Math.ceil(range.to));
  return to < from ? [] : candles.slice(from, to + 1);
}

export interface HighLow {
  high: number;
  low: number;
}

/** Highest and lowest price of the given bars. */
export function highLow(candles: readonly Candle[]): HighLow | null {
  if (candles.length === 0) return null;
  let high = -Infinity;
  let low = Infinity;
  for (const candle of candles) {
    high = Math.max(high, candle.high);
    low = Math.min(low, candle.low);
  }
  return { high, low };
}

/**
 * Two price lines with "High" and "Low" labels at the extremes of the
 * bars in view or of all of them. The chart draws price line titles on its top
 * layer, over the "+" by the price scale, so the titles are drawn here, on the
 * normal layer, instead.
 */
export class HighLowLines implements ISeriesPrimitive<Time> {
  private lines: { high: IPriceLine; low: IPriceLine } | null = null;
  private visible = true;
  private color = '#2962ff';
  private lineWidth: LineWidth = 1;
  private lineStyle = LineStyle.SparseDotted;
  private titles = { high: 'High', low: 'Low' };
  private levels: HighLow | null = null;
  private candles: readonly Candle[] = [];
  private range: LogicalRange | null = null;
  private mode: HighLowRange = 'visible';

  private params: SeriesAttachedParameter<Time> | null = null;
  private readonly titleView: IPrimitivePaneView = {
    zOrder: () => 'normal',
    renderer: () => ({ draw: (target) => this.drawTitles(target) }),
  };

  constructor(private readonly series: ISeriesApi<SeriesType>) {}

  attached(params: SeriesAttachedParameter<Time>): void {
    this.params = params;
  }

  detached(): void {
    this.params = null;
  }

  paneViews(): readonly IPrimitivePaneView[] {
    return [this.titleView];
  }

  /** "High" and "Low" in a box of the line color, at the pane's right edge. */
  private drawTitles(target: RenderTarget): void {
    const levels = this.visible ? this.levels : null;
    const params = this.params;
    if (!levels || !params) return;
    const { fontSize, fontFamily } = params.chart.options().layout;
    const padding = (fontSize / 12) * 5;
    const height = fontSize + 2 * ((fontSize / 12) * 2.5);
    target.useMediaCoordinateSpace(({ context, mediaSize }) => {
      context.font = `${fontSize}px ${fontFamily}`;
      context.textBaseline = 'middle';
      const titles: [number, string][] = [
        [levels.high, this.titles.high],
        [levels.low, this.titles.low],
      ];
      titles.forEach(([price, title]) => {
        const y = this.series.priceToCoordinate(price);
        if (y === null) return;
        const width = Math.ceil(context.measureText(title).width) + padding * 2;
        const left = mediaSize.width - width;
        context.fillStyle = this.color;
        context.beginPath();
        context.roundRect(left, y - height / 2, width, height, 2);
        context.fill();
        context.fillStyle = contrastText(this.color);
        context.fillText(title, left + padding, y);
      });
    });
  }

  update(candles: readonly Candle[]): void {
    this.candles = candles;
    this.measure();
  }

  /** The bars in view changed (scroll, zoom). */
  setRange(range: LogicalRange | null): void {
    this.range = range;
    if (this.mode === 'visible') this.measure();
  }

  setMode(mode: HighLowRange): void {
    if (mode === this.mode) return;
    this.mode = mode;
    this.measure();
  }

  private measure(): void {
    const bars =
      this.mode === 'visible'
        ? barsInRange(this.candles, this.range)
        : this.candles;
    const levels = highLow(bars);
    // Most ticks and scroll frames leave the high and low where they were.
    if (
      levels?.high === this.levels?.high &&
      levels?.low === this.levels?.low &&
      (levels === null) === (this.levels === null)
    )
      return;
    this.levels = levels;
    this.render();
  }

  setVisible(visible: boolean): void {
    this.visible = visible;
    this.render();
  }

  setColor(color: string): void {
    this.color = color;
    this.render();
  }

  setLine(width: LineWidth, style: LineStyle): void {
    this.lineWidth = width;
    this.lineStyle = style;
    this.render();
  }

  setTitles(high: string, low: string): void {
    this.titles = { high, low };
    this.render();
  }

  private render(): void {
    const levels = this.visible ? this.levels : null;
    if (!levels) {
      this.remove();
      return;
    }
    this.params?.requestUpdate();
    const options = (price: number): CreatePriceLineOptions => ({
      price,
      color: this.color,
      lineWidth: this.lineWidth,
      lineStyle: this.lineStyle,
      axisLabelVisible: true,
    });
    if (!this.lines) {
      this.lines = {
        high: this.series.createPriceLine(options(levels.high)),
        low: this.series.createPriceLine(options(levels.low)),
      };
      return;
    }
    this.lines.high.applyOptions(options(levels.high));
    this.lines.low.applyOptions(options(levels.low));
  }

  private remove(): void {
    this.params?.requestUpdate();
    if (!this.lines) return;
    this.series.removePriceLine(this.lines.high);
    this.series.removePriceLine(this.lines.low);
    this.lines = null;
  }
}
