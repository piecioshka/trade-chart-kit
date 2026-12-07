import {
  HistogramSeries,
  LineSeries,
  type IChartApi,
  type ISeriesApi,
  type PriceFormatCustom,
  type SeriesType,
} from 'lightweight-charts';
import type { ChartExtensions } from '../core/types';
import { LINE_STYLES } from '../core/priceSeries';
import { toLineWidth } from '../math/chartControllerMath';
import { formatVolume } from '../react/format';
import { fitsPriceScale, indicatorScaleId } from './indicatorScale';
import { seriesData, tintOf } from './seriesData';
import type { ChartIndicator, IndicatorOutput } from './types';

/** Indicator pane scales: hundreds of millions read as `295.07M`. */
const COMPACT_FORMAT: PriceFormatCustom = {
  type: 'custom',
  formatter: formatVolume,
  minMove: 0.01,
};

/** Stretch of the price pane against 1 of each indicator pane. */
const MAIN_PANE_STRETCH = 3;

export interface IndicatorsFeatureOptions {
  extensions: Pick<
    ChartExtensions,
    'chart' | 'addPane' | 'candles' | 'onCandles'
  >;
  /** The palette's `level` color, for levels without a color of their own. */
  levelColor(): string;
}

interface IndicatorEntry {
  indicator: ChartIndicator;
  series: ISeriesApi<SeriesType>[];
}

/** An indicator and the pane it draws in. */
interface Placed {
  indicator: ChartIndicator;
  pane: number;
}

/**
 * Indicators of the host: their outputs as series on the price pane or in panes of their own
 * under it, recomputed on every change of the bars but a tick or a new bar. Nothing is drawn
 * and nothing is computed until `sync(true)`.
 */
export class IndicatorsFeature {
  private indicators: readonly ChartIndicator[] = [];
  private entries: IndicatorEntry[] = [];
  /** Panes of the indicators under the main one, top to bottom. */
  private panes: { index: number; remove(): void }[] = [];
  private detach: (() => void) | null = null;

  constructor(private readonly options: IndicatorsFeatureOptions) {}

  /** Draws or removes everything; the same state twice does nothing. */
  sync(enabled: boolean): void {
    if (enabled === (this.detach !== null)) return;
    if (!enabled) {
      this.detach?.();
      this.detach = null;
      this.clearSeries();
      this.syncPanes(0);
      return;
    }
    // A tick or a new bar keeps the bars before it.
    this.detach = this.options.extensions.onCandles((_, kind) => {
      if (kind === 'reset' || kind === 'prepend') this.render();
    });
    this.render();
  }

  /** The host's list; hidden ones stay in it but draw nothing. */
  setIndicators(list: readonly ChartIndicator[]): void {
    this.indicators = list;
    if (this.detach) this.render();
  }

  /**
   * Computes these indicators again, after data of the host they use changed; a change in the
   * number of their outputs rebuilds every series.
   */
  refreshIndicators(ids: readonly string[]): void {
    const updates = this.entries
      .filter(({ indicator }) => ids.includes(indicator.id))
      .map((entry) => ({ entry, outputs: this.compute(entry.indicator) }));
    if (updates.length === 0) return;
    if (
      updates.some(
        ({ entry, outputs }) => outputs.length !== entry.series.length,
      )
    ) {
      this.render();
      return;
    }
    updates.forEach(({ entry, outputs }) => this.setOutputData(entry, outputs));
  }

  /** Draws everything again, after the level color changed say. */
  repaint(): void {
    if (this.detach) this.render();
  }

  /** The visible indicators' outputs on the loaded bars; none while the feature is off. */
  outputs(): { id: string; outputs: IndicatorOutput[] }[] {
    if (!this.detach) return [];
    return this.visible().map((indicator) => ({
      id: indicator.id,
      outputs: this.compute(indicator),
    }));
  }

  /** Elements of the indicator panes under the main one, top to bottom. */
  paneElements(): HTMLElement[] {
    const panes = this.chart().panes();
    return this.panes.flatMap(
      ({ index }) => panes[index]?.getHTMLElement() ?? [],
    );
  }

  private chart(): IChartApi {
    return this.options.extensions.chart;
  }

  private visible(): ChartIndicator[] {
    return this.indicators.filter((indicator) => !indicator.hidden);
  }

  private compute(indicator: ChartIndicator): IndicatorOutput[] {
    return indicator.compute(this.options.extensions.candles());
  }

  /** Bar times for a line that breaks between runs; undefined for the others. */
  private gapTimes(indicator: ChartIndicator): number[] | undefined {
    return indicator.gaps
      ? this.options.extensions.candles().map((candle) => candle.time)
      : undefined;
  }

  private setOutputData(
    entry: IndicatorEntry,
    outputs: IndicatorOutput[],
  ): void {
    const tint = tintOf(entry.indicator.opacity);
    const gapTimes = this.gapTimes(entry.indicator);
    outputs.forEach((output, index) =>
      entry.series[index]?.setData(seriesData(output, tint, gapTimes)),
    );
  }

  private render(): void {
    // Pane sizes the user dragged survive a rebuild with the same panes.
    const stretch = this.chart()
      .panes()
      .map((pane) => pane.getStretchFactor());
    this.clearSeries();
    const visible = this.visible();
    this.syncPanes(
      visible.filter(({ placement }) => placement === 'pane').length,
    );
    this.entries = this.place(visible).map(({ indicator, pane }) => ({
      indicator,
      series: this.addSeries(indicator, pane),
    }));
    this.restoreStretch(stretch);
  }

  /** Each pane indicator in the next pane of its own, the overlays on the price pane. */
  private place(visible: readonly ChartIndicator[]): Placed[] {
    let next = 0;
    return visible.map((indicator) => {
      if (indicator.placement === 'overlay') return { indicator, pane: 0 };
      const pane = this.panes[next]?.index ?? 0;
      next += 1;
      return { indicator, pane };
    });
  }

  private clearSeries(): void {
    const chart = this.chart();
    this.entries.forEach(({ series }) =>
      series.forEach((item) => chart.removeSeries(item)),
    );
    this.entries = [];
  }

  /** As many indicator panes as asked for; the ones already there stay. */
  private syncPanes(count: number): void {
    const { extensions } = this.options;
    while (this.panes.length < count) this.panes.push(extensions.addPane(1));
    while (this.panes.length > count) this.panes.pop()?.remove();
  }

  private restoreStretch(stretch: readonly number[]): void {
    const panes = this.chart().panes();
    const samePanes = panes.length === stretch.length;
    panes.forEach((pane, index) =>
      pane.setStretchFactor(
        (samePanes ? stretch[index] : undefined) ??
          (index === 0 ? MAIN_PANE_STRETCH : 1),
      ),
    );
  }

  private addSeries(
    indicator: ChartIndicator,
    pane: number,
  ): ISeriesApi<SeriesType>[] {
    const tint = tintOf(indicator.opacity);
    const gapTimes = this.gapTimes(indicator);
    return this.compute(indicator).map((output, index) => {
      const series = this.addOutput(indicator, output, pane);
      series.setData(seriesData(output, tint, gapTimes));
      if (index === 0 && output.kind === 'line')
        this.addLevels(indicator, series);
      return series;
    });
  }

  private addOutput(
    indicator: ChartIndicator,
    output: IndicatorOutput,
    pane: number,
  ): ISeriesApi<SeriesType> {
    const color = tintOf(indicator.opacity)(output.color);
    const common = commonOptions(indicator.id, output, pane);
    if (output.kind === 'histogram')
      return this.chart().addSeries(
        HistogramSeries,
        { ...common, color },
        pane,
      );
    return this.chart().addSeries(
      LineSeries,
      {
        ...common,
        color,
        lineWidth: toLineWidth(indicator.lineWidth ?? (output.thin ? 1 : 2)),
        lineStyle: LINE_STYLES[indicator.dash ?? 'solid'],
      },
      pane,
    );
  }

  /** Guide levels as price lines of the series, without labels on the scale. */
  private addLevels(
    indicator: ChartIndicator,
    series: ISeriesApi<SeriesType>,
  ): void {
    indicator.levels?.forEach((level) =>
      series.createPriceLine({
        price: level,
        color: indicator.levelColor ?? this.options.levelColor(),
        lineStyle: LINE_STYLES[indicator.levelDash ?? 'dashed'],
        lineWidth: toLineWidth(indicator.levelWidth ?? 1),
        axisLabelVisible: false,
      }),
    );
  }
}

/** Options every series of an indicator shares, by its pane and scale. */
function commonOptions(id: string, output: IndicatorOutput, pane: number) {
  const priceScaleId = indicatorScaleId(id, output);
  return {
    lastValueVisible: pane > 0,
    priceLineVisible: false,
    crosshairMarkerVisible: false,
    ...(priceScaleId ? { priceScaleId } : {}),
    // Auto scale of the price fits the candles alone.
    ...(fitsPriceScale(pane, output)
      ? {}
      : { autoscaleInfoProvider: () => null }),
    // Pane figures run into hundreds of millions.
    ...(pane > 0 ? { priceFormat: COMPACT_FORMAT } : {}),
  };
}
