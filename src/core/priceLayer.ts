import {
  CandlestickSeries,
  HistogramSeries,
  type IChartApi,
  type ISeriesApi,
  type ISeriesPrimitive,
  type PriceFormat,
  type SeriesType,
  type Time,
} from 'lightweight-charts';
import type { ChartPalette } from '../palette';
import { scaleFormat } from '../math/chartControllerMath';
import { RoundPricesPrimitive } from '../primitives/roundPrices';
import type { Candle, ChartDisplay, ChartType } from '../types';
import { PrimitiveRegistry } from './extensions';
import {
  gradientRange,
  sameGradientRange,
  type GradientRange,
} from './lineGradient';
import {
  HeikinAshiTail,
  bar,
  candleLook,
  candlesShown,
  createPriceSeries,
  lastPriceLook,
  lineLook,
  priceData,
  recolorPriceSeries,
  updatePriceSeries,
  volumeBar,
  type PriceColors,
} from './priceSeries';

/** What the price layer draws from: the core's current settings. */
export interface PriceLook {
  candles: readonly Candle[];
  chartType: ChartType;
  display: ChartDisplay;
  palette: ChartPalette;
  precision: number;
  /** False hides the price: see-through candles, no last price, type series off. */
  priceVisible: boolean;
  roundPrices: boolean;
  volume: boolean;
}

/**
 * The series of the price and the volume. The candle series stays on every chart type: it holds
 * the core primitives, the markers and the price lines, and goes see-through while another series
 * (`typeSeries`) draws the price. Extension primitives sit on whichever series draws it.
 */
export class PriceLayer {
  readonly candleSeries: ISeriesApi<'Candlestick'>;
  private typeSeries: ISeriesApi<SeriesType> | null = null;
  private volume: ISeriesApi<'Histogram'> | null = null;
  private readonly primitives = new PrimitiveRegistry();
  private readonly roundPrices = new RoundPricesPrimitive();
  private roundPricesAttached = false;
  private readonly heikinAshiTail = new HeikinAshiTail();
  /** What the points of `typeSeries` are colored by now; null without a gradient. */
  private gradient: GradientRange | null = null;

  constructor(
    private readonly chart: IChartApi,
    private readonly look: () => PriceLook,
    private readonly onSeriesChange: (series: ISeriesApi<SeriesType>) => void,
  ) {
    this.candleSeries = chart.addSeries(CandlestickSeries, {});
    this.primitives.moveTo(this.candleSeries);
  }

  /** The series that draws the price. */
  priceSeries(): ISeriesApi<SeriesType> {
    return this.typeSeries ?? this.candleSeries;
  }

  volumeSeries(): ISeriesApi<'Histogram'> | null {
    return this.volume;
  }

  /** A primitive of an extension; `rank` orders it (see `PrimitiveRegistry`). */
  attachPrimitive(
    primitive: ISeriesPrimitive<Time>,
    rank?: number,
  ): () => void {
    return this.primitives.attach(primitive, rank);
  }

  colors(): PriceColors {
    const { display, palette } = this.look();
    return {
      up: display.upColor ?? palette.up,
      down: display.downColor ?? palette.down,
      line: palette.line,
    };
  }

  /** Every bar sent again. */
  setData(): void {
    const { candles, palette } = this.look();
    this.candleSeries.setData(candles.map(bar));
    if (this.typeSeries) this.setTypeData(this.typeSeries);
    this.volume?.setData(candles.map((candle) => volumeBar(candle, palette)));
  }

  /** Only the newest bar sent, after a tick or one more bar. */
  updateTail(): void {
    const { candles, chartType, palette } = this.look();
    const last = candles.at(-1);
    if (!last) return;
    this.candleSeries.update(bar(last));
    this.volume?.update(volumeBar(last, palette));
    if (!this.typeSeries || this.syncGradient()) return;
    updatePriceSeries(
      this.typeSeries,
      chartType,
      candles,
      this.colors(),
      this.heikinAshiTail,
      this.gradient,
    );
  }

  /**
   * Colors the line again when the closes in view have changed, after a pan, a zoom, a live
   * price past them or a switch of the option; true when every point was sent.
   */
  syncGradient(): boolean {
    if (
      !this.typeSeries ||
      sameGradientRange(this.gradientInView(), this.gradient)
    )
      return false;
    this.setTypeData(this.typeSeries);
    return true;
  }

  /** The price format on the price series, with bold round prices if asked. */
  applyFormat(): void {
    const priceFormat = this.priceFormat();
    this.candleSeries.applyOptions({ priceFormat });
    this.typeSeries?.applyOptions({ priceFormat });
  }

  /** The series of the chart type built anew, for a new type or new colors. */
  rebuild(): void {
    const old = this.typeSeries;
    const shown = this.priceSeries();
    this.typeSeries = this.createTypeSeries();
    // Extension primitives leave the old series before it leaves the chart.
    this.primitives.moveTo(this.priceSeries());
    if (old) this.chart.removeSeries(old);
    this.applyLook();
    const series = this.priceSeries();
    if (series !== shown) this.onSeriesChange(series);
  }

  /** Candle colors and the last price line on whichever series shows the price. */
  applyLook(): void {
    const { chartType, display, palette, priceVisible } = this.look();
    // See-through, the candle series stays on the scale and keeps its primitives and markers.
    this.candleSeries.applyOptions(
      candleLook(chartType, display, this.colors(), priceVisible),
    );
    const priceLine = lastPriceLook(display, palette.lastPriceLine);
    this.candleSeries.applyOptions(
      this.typeSeries || !priceVisible
        ? { priceLineVisible: false, lastValueVisible: false }
        : priceLine,
    );
    this.typeSeries?.applyOptions({
      ...priceLine,
      ...lineLook(chartType, display),
      visible: priceVisible,
    });
  }

  /** The volume series and the round prices, added or removed as the features say. */
  sync(): void {
    this.syncVolume();
    const { roundPrices } = this.look();
    if (roundPrices === this.roundPricesAttached) return;
    this.roundPricesAttached = roundPrices;
    if (roundPrices) this.candleSeries.attachPrimitive(this.roundPrices);
    else this.candleSeries.detachPrimitive(this.roundPrices);
    this.applyFormat();
  }

  applyVolumeMargins(): void {
    if (!this.volume) return;
    const { display } = this.look();
    this.chart.priceScale('volume').applyOptions({
      scaleMargins: { top: 1 - display.volumeHeight / 100, bottom: 0 },
    });
  }

  /** New theme or candle colors on the series that are there: none is rebuilt. */
  repaint(): void {
    const { candles, chartType } = this.look();
    if (this.typeSeries)
      recolorPriceSeries(this.typeSeries, chartType, this.colors(), candles);
    this.repaintVolume();
    this.applyLook();
  }

  /** Volume bars again, in the colors of a new palette. */
  repaintVolume(): void {
    const { candles, palette } = this.look();
    this.volume?.setData(candles.map((candle) => volumeBar(candle, palette)));
  }

  /** Detaches every primitive; `chart.remove()` does not call `detached()` on its own. */
  detach(): void {
    this.primitives.detachAll();
    if (this.roundPricesAttached)
      this.candleSeries.detachPrimitive(this.roundPrices);
    this.roundPricesAttached = false;
  }

  private priceFormat(): PriceFormat {
    const { precision } = this.look();
    return this.roundPricesAttached
      ? this.roundPrices.format(precision)
      : scaleFormat(precision);
  }

  private createTypeSeries(): ISeriesApi<SeriesType> | null {
    const { candles, chartType } = this.look();
    if (candlesShown(chartType)) return null;
    const series = createPriceSeries(
      this.chart,
      chartType,
      this.colors(),
      candles,
    );
    series.applyOptions({ priceFormat: this.priceFormat() });
    this.setTypeData(series);
    return series;
  }

  private setTypeData(series: ISeriesApi<SeriesType>): void {
    const { candles, chartType } = this.look();
    this.gradient = this.gradientInView();
    series.setData(priceData(chartType, candles, this.colors(), this.gradient));
  }

  private gradientInView(): GradientRange | null {
    const { candles, chartType, display } = this.look();
    if (!display.lineChartGradient) return null;
    const view = this.chart.timeScale().getVisibleLogicalRange();
    return gradientRange(chartType, candles, view);
  }

  private syncVolume(): void {
    const { volume, candles, palette } = this.look();
    if (volume === (this.volume !== null)) return;
    if (this.volume) {
      this.chart.removeSeries(this.volume);
      this.volume = null;
      return;
    }
    this.volume = this.chart.addSeries(
      HistogramSeries,
      {
        priceScaleId: 'volume',
        priceFormat: { type: 'volume' },
        lastValueVisible: false,
        priceLineVisible: false,
      },
      0,
    );
    this.applyVolumeMargins();
    this.volume.setData(candles.map((candle) => volumeBar(candle, palette)));
  }
}
