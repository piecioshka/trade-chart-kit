import {
  HistogramSeries,
  LineSeries,
  type IChartApi,
  type ISeriesApi,
  type MouseEventParams,
  type PriceFormatCustom,
  type SeriesType,
} from 'lightweight-charts';
import { MAIN_PANE_STRETCH } from '../core/chartOptions';
import { LINE_STYLES } from '../core/priceSeries';
import type {
  CandlesKind,
  ChartExtensions,
  IndicatorsUpdateKind,
  TradeChartEvents,
} from '../core/types';
import type { Tool } from '../drawings/drawingTools';
import { toLineWidth } from '../math/chartControllerMath';
import { formatVolume } from '../math/format';
import { fitsPriceScale, indicatorScaleId } from './indicatorScale';
import {
  lastPoints,
  latestValues,
  livePoints,
  liveSeriesPoint,
  liveTail,
  seriesNear,
  seriesValues,
  type LiveTail,
  type LivePoint,
} from './liveUpdates';
import { seriesData, tintOf } from './seriesData';
import type { ChartIndicator, IndicatorOutput } from './types';

/** Indicator pane scales: hundreds of millions read as `295.07M`. */
const COMPACT_FORMAT: PriceFormatCustom = {
  type: 'custom',
  formatter: formatVolume,
  minMove: 0.01,
};

export interface IndicatorsFeatureOptions {
  extensions: Pick<
    ChartExtensions,
    'chart' | 'addPane' | 'candles' | 'onPointer'
  >;
  /** The palette's `level` color, for levels without a color of their own. */
  levelColor(): string;
  events(): Pick<TradeChartEvents, 'onIndicatorEdit'>;
  /** The tool of the drawings: only the cursor opens an indicator. */
  tool(): Tool;
  /** The drawing at a point of the main pane; a double-click there is the drawing's. */
  drawingAt(x: number, y: number): string | null;
  /** The alert line at a height of the main pane; a double-click there is the alert's. */
  alertIdAt(y: number): string | null;
}

interface IndicatorEntry {
  indicator: ChartIndicator;
  series: ISeriesApi<SeriesType>[];
  /** The live bar's computer, built on the first tick of a set of closed bars. */
  tail?: LiveTail;
}

/** An indicator and the pane it draws in. */
interface Placed {
  indicator: ChartIndicator;
  pane: number;
}

/**
 * Indicators of the host: their outputs as series on the price pane or in panes of their own
 * under it. Other bars compute everything again; a tick or a new bar updates only the live bar
 * of each line (from the indicator's tail when it has one). Nothing is drawn and nothing is
 * computed until `sync(true)`. The core calls it directly on each change of the bars, after the
 * price series took them, and reports the update to the host after that.
 */
export class IndicatorsFeature {
  private indicators: readonly ChartIndicator[] = [];
  private entries: IndicatorEntry[] = [];
  /** Panes of the indicators under the main one, top to bottom. */
  private panes: { index: number; remove(): void }[] = [];
  private enabled = false;
  /** Values of each visible indicator on the newest bar, by id. */
  private latest: Record<string, number[]> = {};
  /** The last crosshair move, for a double-click at its point. */
  private crosshair: MouseEventParams | null = null;

  constructor(private readonly options: IndicatorsFeatureOptions) {
    // Registered after the alerts and the drawings: they take a double-click on theirs first.
    options.extensions.onPointer('dblclick', () => this.onDoubleClick());
  }

  /** Draws or removes everything; true when the state changed. */
  sync(enabled: boolean): boolean {
    if (enabled === this.enabled) return false;
    this.enabled = enabled;
    if (enabled) {
      this.render();
      return true;
    }
    this.clearSeries();
    this.syncPanes(0);
    this.latest = {};
    this.crosshair = null;
    return true;
  }

  /** The host's list; hidden ones stay in it but draw nothing. True when anything was drawn. */
  setIndicators(list: readonly ChartIndicator[]): boolean {
    this.indicators = list;
    if (!this.enabled) return false;
    this.render();
    return true;
  }

  /**
   * Computes these indicators again, after data of the host they use changed; a change in the
   * number of their outputs rebuilds every series. True when that drew anything: false for none
   * of them on the chart, or for ones without outputs (their values stay empty).
   */
  refreshIndicators(ids: readonly string[]): boolean {
    const refreshed = this.refreshEntries(
      this.entries.filter(({ indicator }) => ids.includes(indicator.id)),
    );
    return refreshed === 'data' || refreshed === 'rebuilt';
  }

  /** Draws everything again, after the level color changed say; true when on. */
  repaint(): boolean {
    if (!this.enabled) return false;
    this.render();
    return true;
  }

  /**
   * New bars of the core, after the price series took them: other bars compute everything
   * again (`full`), a new bar recomputes the once-per-bar indicators and puts the live bar of
   * the others (`bar`), a tick only the live bar (`tick`). Null while off.
   */
  candlesChanged(kind: CandlesKind): IndicatorsUpdateKind | null {
    if (!this.enabled) return null;
    if (kind === 'reset' || kind === 'prepend') {
      this.render();
      return 'full';
    }
    if (kind === 'append') {
      const perBar = this.entries.filter(
        ({ indicator }) => indicator.updates === 'bar',
      );
      if (this.refreshEntries(perBar) === 'rebuilt') return 'full';
    }
    this.updateTails();
    return kind === 'append' ? 'bar' : 'tick';
  }

  /** The values of each visible indicator on the newest bar, by id; none while off. */
  latestValues(): Record<string, number[]> {
    return { ...this.latest };
  }

  /** The values of each visible indicator under the crosshair, by id; none while off. */
  crosshairMoved(param: MouseEventParams): Record<string, number[]> {
    if (!this.enabled) return {};
    this.crosshair = param;
    return Object.fromEntries(
      this.entries.map(({ indicator, series }) => [
        indicator.id,
        seriesValues(series, param),
      ]),
    );
  }

  /** The visible indicators' outputs on the loaded bars; none while the feature is off. */
  outputs(): { id: string; outputs: IndicatorOutput[] }[] {
    if (!this.enabled) return [];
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

  /**
   * New data for the series of these entries (`data`), or a rebuild of every series when their
   * output count changed (`rebuilt`); `empty` when none of them has outputs, `none` for no
   * entries.
   */
  private refreshEntries(
    entries: readonly IndicatorEntry[],
  ): 'none' | 'empty' | 'data' | 'rebuilt' {
    const updates = entries.map((entry) => ({
      entry,
      outputs: this.compute(entry.indicator),
    }));
    if (updates.length === 0) return 'none';
    if (
      updates.some(
        ({ entry, outputs }) => outputs.length !== entry.series.length,
      )
    ) {
      this.render();
      return 'rebuilt';
    }
    updates.forEach(({ entry, outputs }) => {
      // The host's data changed: a tail built on the old data is stale.
      entry.tail = undefined;
      this.setOutputData(entry, outputs);
    });
    // Indicators without outputs draw nothing, and their values stay empty.
    return updates.some(({ outputs }) => outputs.length > 0) ? 'data' : 'empty';
  }

  /** The live bar of every indicator that follows the ticks. */
  private updateTails(): void {
    const candles = this.options.extensions.candles();
    const live = candles.at(-1);
    if (!live) return;
    this.entries.forEach((entry) => {
      if (entry.indicator.updates === 'bar') return;
      entry.tail = liveTail(entry.indicator, candles, entry.tail);
      const points = livePoints(entry.tail, live, () =>
        this.compute(entry.indicator),
      );
      this.remember(entry.indicator.id, points);
      this.writeLive(entry, points, live.time);
    });
  }

  private writeLive(
    { indicator, series }: IndicatorEntry,
    points: readonly LivePoint[],
    liveTime: number,
  ): void {
    const tint = tintOf(indicator.opacity);
    points.forEach((point, index) => {
      const target = series[index];
      const data =
        target &&
        liveSeriesPoint(
          point,
          target.seriesType(),
          liveTime,
          tint,
          indicator.gaps === true,
        );
      if (target && data) target.update(data);
    });
  }

  private remember(id: string, points: readonly LivePoint[]): void {
    const lastTime = this.options.extensions.candles().at(-1)?.time;
    this.latest[id] = latestValues(points, lastTime);
  }

  /**
   * A double-click near an indicator line with the cursor, not on a drawing or an alert line
   * of the price pane, opens that indicator.
   */
  private onDoubleClick(): boolean {
    const param = this.crosshair;
    const point = param?.point;
    if (!param || !point || this.options.tool() !== 'cursor') return false;
    // Drawings and alert lines sit on the price pane. The point is in the pixels of the pane
    // it is over, from that pane's top-left corner, so only on the price pane does it match.
    const onPricePane = (param.paneIndex ?? 0) === 0;
    if (
      onPricePane &&
      (this.options.drawingAt(point.x, point.y) !== null ||
        this.options.alertIdAt(point.y) !== null)
    )
      return false;
    const hovered = param.hoveredInfo?.series;
    const entry =
      this.entries.find(({ series }) =>
        series.some((item) => seriesNear(item, param)),
      ) ??
      this.entries.find(({ series }) =>
        series.some((item) => item === hovered),
      );
    if (!entry) return false;
    this.options.events().onIndicatorEdit?.(entry.indicator.id);
    return true;
  }

  private setOutputData(
    entry: IndicatorEntry,
    outputs: IndicatorOutput[],
  ): void {
    this.remember(entry.indicator.id, lastPoints(outputs));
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
    this.latest = {};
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
    const outputs = this.compute(indicator);
    this.remember(indicator.id, lastPoints(outputs));
    return outputs.map((output, index) => {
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
