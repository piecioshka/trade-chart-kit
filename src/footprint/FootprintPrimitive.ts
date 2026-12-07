import type {
  IPrimitivePaneRenderer,
  IPrimitivePaneView,
  ISeriesPrimitive,
  SeriesAttachedParameter,
  Time,
} from 'lightweight-charts';
import { formatSize } from '../math/format';
import { toTime } from '../time/time';
import type { Candle } from '../types';
import { groupLevels, rowStep } from './rows';
import type { FootprintBar, FootprintCell } from './types';

type RenderTarget = Parameters<IPrimitivePaneRenderer['draw']>[0];
type Context = CanvasRenderingContext2D;

/** Height a price row aims for, in CSS pixels, so its numbers stay readable. */
const ROW_PX = 14;
/** Narrower cells only show their colors, the numbers would not fit. */
const TEXT_MIN_WIDTH = 44;
const TEXT_MIN_HEIGHT = 9;

const total = (cell: FootprintCell) => cell.buy + cell.sell;

interface FootprintState {
  visible: boolean;
  bars: readonly FootprintBar[];
  /** The chart's candles, for the thin candle next to the cells. */
  candles: readonly Candle[];
  tick: number;
  background: string;
  text: string;
  up: string;
  down: string;
}

interface CellBox {
  left: number;
  top: number;
  width: number;
  height: number;
  share: number;
  control: boolean;
}

/** Where a bar sits: its slot on the chart and the price rows it is split into. */
interface BarSlot {
  x: number;
  spacing: number;
  step: number;
}

/** The busiest row of a bar: its point of control. */
function pointOfControl(rows: Map<number, FootprintCell>): number | undefined {
  let best: number | undefined;
  for (const [row, cell] of rows)
    if (best === undefined || total(cell) > total(rows.get(best) ?? cell))
      best = row;
  return best;
}

/**
 * The volume footprint chart type: inside every bar with live trades, the
 * volume sold × bought at each price row, a bar as long as the row's volume
 * tinted by the side that traded more, the point of control outlined, a thin
 * candle on the left and the bar's delta underneath. Bars from before the
 * chart opened keep their plain candles, the sources do not hand out old trades.
 */
export class FootprintPrimitive implements ISeriesPrimitive<Time> {
  private params: SeriesAttachedParameter<Time> | null = null;
  private state: FootprintState = {
    visible: false,
    bars: [],
    candles: [],
    tick: 0.01,
    background: '#ffffff',
    text: '#131722',
    up: '#089981',
    down: '#f23645',
  };
  private readonly view: IPrimitivePaneView = {
    renderer: () => ({ draw: (target) => this.draw(target) }),
  };

  attached(params: SeriesAttachedParameter<Time>): void {
    this.params = params;
  }

  detached(): void {
    this.params = null;
  }

  update(patch: Partial<FootprintState>): void {
    this.state = { ...this.state, ...patch };
    this.params?.requestUpdate();
  }

  paneViews(): readonly IPrimitivePaneView[] {
    return [this.view];
  }

  private draw(target: RenderTarget): void {
    const { visible, bars } = this.state;
    const params = this.params;
    if (!visible || bars.length === 0 || !params) return;
    const { series, chart } = params;
    const top = series.coordinateToPrice(0);
    const below = series.coordinateToPrice(ROW_PX);
    if (top === null || below === null) return;
    const step = rowStep(Math.abs(top - below), this.state.tick, 1);
    const spacing = chart.timeScale().options().barSpacing;
    target.useMediaCoordinateSpace(({ context, mediaSize }) => {
      for (const bar of bars) {
        const x = chart.timeScale().timeToCoordinate(toTime(bar.time));
        const inView =
          x !== null && x >= -spacing && x <= mediaSize.width + spacing;
        if (inView) this.drawBar(context, bar, { x, spacing, step });
      }
    });
  }

  /** Footprint bars are the newest, so the search runs from the end. */
  private candleAt(time: number): Candle | undefined {
    const { candles } = this.state;
    for (let index = candles.length - 1; index >= 0; index -= 1) {
      const candle = candles[index];
      if (!candle || candle.time < time) return undefined;
      if (candle.time === time) return candle;
    }
    return undefined;
  }

  private fontFamily(): string {
    return this.params?.chart.options().layout.fontFamily ?? 'sans-serif';
  }

  private y(price: number): number | null {
    return this.params?.series.priceToCoordinate(price) ?? null;
  }

  private drawBar(context: Context, bar: FootprintBar, slot: BarSlot): void {
    const rows = groupLevels(bar, slot.step);
    if (rows.size === 0) return;
    const candle = this.candleAt(bar.time);
    const bottom = this.clearSlot(context, rows, slot, candle);
    if (bottom === null) return;
    const left = slot.x - slot.spacing / 2 + 1;
    const width = slot.spacing - 2;
    const candleWidth = Math.max(1, Math.min(6, width * 0.15));
    if (candle) this.drawCandle(context, candle, left, candleWidth);
    const cellsLeft = left + candleWidth + 2;
    const cellsWidth = width - candleWidth - 2;
    if (cellsWidth <= 2) return;
    this.drawRows(context, rows, slot.step, { left: cellsLeft, cellsWidth });
    this.drawDelta(context, bar, cellsLeft, cellsWidth, bottom);
  }

  /**
   * Covers the plain candle the series draws in the bar's slot; returns the lowest y of the
   * bar, or null when its prices are off the scale.
   */
  private clearSlot(
    context: Context,
    rows: Map<number, FootprintCell>,
    slot: BarSlot,
    candle: Candle | undefined,
  ): number | null {
    const keys = [...rows.keys()];
    const high = Math.max(
      Math.max(...keys) + slot.step,
      candle?.high ?? -Infinity,
    );
    const low = Math.min(Math.min(...keys), candle?.low ?? Infinity);
    const yHigh = this.y(high);
    const yLow = this.y(low);
    if (yHigh === null || yLow === null) return null;
    context.fillStyle = this.state.background;
    context.fillRect(
      slot.x - slot.spacing / 2 + 1,
      yHigh - 1,
      slot.spacing - 2,
      yLow - yHigh + 2,
    );
    return yLow;
  }

  private drawRows(
    context: Context,
    rows: Map<number, FootprintCell>,
    step: number,
    area: { left: number; cellsWidth: number },
  ): void {
    const largest = Math.max(...[...rows.values()].map(total), 1e-12);
    const control = pointOfControl(rows);
    for (const [row, cell] of rows) {
      const y1 = this.y(row + step);
      const y2 = this.y(row);
      if (y1 !== null && y2 !== null)
        this.drawCell(context, cell, {
          left: area.left,
          top: y1,
          width: area.cellsWidth,
          height: y2 - y1,
          share: total(cell) / largest,
          control: row === control,
        });
    }
  }

  private drawCandle(
    context: Context,
    candle: Candle,
    left: number,
    width: number,
  ): void {
    const [high, low, open, close] = [
      candle.high,
      candle.low,
      candle.open,
      candle.close,
    ].map((price) => this.y(price));
    if (
      high === null ||
      low === null ||
      open === null ||
      close === null ||
      high === undefined ||
      low === undefined ||
      open === undefined ||
      close === undefined
    )
      return;
    context.fillStyle =
      candle.close >= candle.open ? this.state.up : this.state.down;
    const middle = left + width / 2;
    context.fillRect(Math.round(middle) - 0.5, high, 1, low - high);
    context.fillRect(
      left,
      Math.min(open, close),
      width,
      Math.max(1, Math.abs(close - open)),
    );
  }

  private drawCell(context: Context, cell: FootprintCell, box: CellBox): void {
    const { left, top, width, height, share, control } = box;
    context.globalAlpha = 0.18 + 0.42 * share;
    context.fillStyle = cell.buy >= cell.sell ? this.state.up : this.state.down;
    context.fillRect(left, top + 0.5, width * share, Math.max(1, height - 1));
    context.globalAlpha = 1;
    if (control) {
      context.strokeStyle = this.state.text;
      context.lineWidth = 1;
      context.strokeRect(left + 0.5, top + 0.5, width - 1, height - 1);
    }
    if (width >= TEXT_MIN_WIDTH && height >= TEXT_MIN_HEIGHT)
      this.drawCellText(context, cell, box);
  }

  private drawCellText(
    context: Context,
    cell: FootprintCell,
    box: CellBox,
  ): void {
    const { left, top, width, height } = box;
    context.fillStyle = this.state.text;
    context.font = `${Math.min(11, height - 2)}px ${this.fontFamily()}`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(
      `${formatSize(cell.sell, true)}×${formatSize(cell.buy, true)}`,
      left + width / 2,
      top + height / 2,
      width - 4,
    );
  }

  /** Bought minus sold over the whole bar, under it. */
  private drawDelta(
    context: Context,
    bar: FootprintBar,
    left: number,
    width: number,
    bottom: number,
  ): void {
    if (width < TEXT_MIN_WIDTH) return;
    let delta = 0;
    for (const cell of bar.levels.values()) delta += cell.buy - cell.sell;
    context.fillStyle = delta >= 0 ? this.state.up : this.state.down;
    context.font = `11px ${this.fontFamily()}`;
    context.textAlign = 'center';
    context.textBaseline = 'top';
    context.fillText(
      `${delta > 0 ? '+' : ''}${formatSize(delta, true)}`,
      left + width / 2,
      bottom + 4,
      width - 4,
    );
  }
}
