import {
  createSeriesMarkers,
  createTextWatermark,
  type IChartApi,
  type IPriceLine,
  type ISeriesApi,
  type ISeriesMarkersPluginApi,
  type LogicalRange,
  type MouseEventParams,
  type SeriesType,
  type Time,
} from 'lightweight-charts';
import { AlertsFeature } from '../alerts/alertsFeature';
import { DrawingsFeature } from '../drawings/drawingsFeature';
import type { Tool } from '../drawings/drawingTools';
import type { ChartDrawing, DrawingKind } from '../drawings/model';
import { CompareFeature } from '../compare/compareFeature';
import type { CompareEntry } from '../compare/types';
import { FootprintFeature } from '../footprint/footprintFeature';
import type { FootprintBar } from '../footprint/types';
import { IndicatorsFeature } from '../indicators/indicatorsFeature';
import type { ChartIndicator, IndicatorOutput } from '../indicators/types';
import type { ChartPalette } from '../palette';
import {
  DEFAULT_DISPLAY,
  DEFAULT_TEXTS,
  type Candle,
  type ChartAlert,
  type ChartDisplay,
  type ChartTexts,
  type ChartType,
} from '../types';
import {
  extrapolateTime,
  timeToSeconds,
  toLineWidth,
} from '../math/chartControllerMath';
import { timeAfter } from '../time/barTime';
import { formatDateTime } from '../time/timeZone';
import { DAY_SECONDS, toTime } from '../time/time';
import { candlesKind } from './candleUpdates';
import { CorePrimitives, skipsWeekends } from './corePrimitives';
import { seriesMarkers } from './markers';
import { LINE_STYLES } from './priceSeries';
import {
  OPENING_BAR_SPACING,
  MAIN_PANE_STRETCH,
  MARGIN_UNIT_PX,
  SCALE_MODES,
  crosshairLabel,
  displayOptions,
  type LabelContext,
  paletteOptions,
} from './chartOptions';
import {
  barIndexAt,
  candleOpenAt,
  createCoreChart,
  mergeTexts,
  pointerLists,
  type Veto,
} from './coreChart';
import { listenDom } from './domEvents';
import { HandlerList, PRIMITIVE_RANK, once } from './extensions';
import { PriceLayer, type PriceLook } from './priceLayer';
import {
  DEFAULT_FEATURES,
  type CandlesKind,
  type ChartExtensions,
  type ChartMarker,
  type ChartPriceLine,
  type CoreFeatures,
  type IndicatorsUpdateKind,
  type PointerHit,
  type TradeChartEvents,
  type TradeChartOptions,
} from './types';
import {
  WHEEL_HANDLE_SCALE,
  createWheelZoom,
  type WheelZoom,
} from './wheelControl';

/** Bars from the oldest one at which the host is asked for older history. */
const LOAD_MORE_THRESHOLD = 30;
const WATERMARK_SIZE = 56;
const CONTAINER_CLASS = 'trade-chart';

/** The extensions and the features of the core on them. */
type Wiring = [
  ChartExtensions,
  AlertsFeature,
  DrawingsFeature,
  IndicatorsFeature,
  CompareFeature,
  FootprintFeature,
];

/**
 * The core candlestick chart on a container element: price, volume, time
 * scale with time zone aware labels, crosshair, wheel zoom and the primitives of the core.
 * Everything else (indicators, drawings, alerts) plugs in through `extensions`.
 */
export class TradeChartCore {
  readonly extensions: ChartExtensions;
  private readonly chart: IChartApi;
  private readonly layer: PriceLayer;
  private candles: readonly Candle[] = [];
  private palette: ChartPalette;
  private display: ChartDisplay;
  private texts: ChartTexts;
  private timeZone: string;
  private timeframeSeconds: number;
  private precision: number;
  private chartType: ChartType;
  private features: CoreFeatures;
  private readonly core: CorePrimitives;
  private readonly markers: ISeriesMarkersPluginApi<Time>;
  private readonly alerts: AlertsFeature;
  private readonly drawings: DrawingsFeature;
  private readonly indicators: IndicatorsFeature;
  private readonly compare: CompareFeature;
  private readonly footprint: FootprintFeature;
  private priceLines: IPriceLine[] = [];
  private readonly watermark: ReturnType<typeof createTextWatermark<Time>>;
  private wheel: WheelZoom | null = null;
  private autoScale = true;
  private latestVisible: boolean | null = null;
  private readonly pointerHandlers = pointerLists();
  private readonly keyHandlers: Veto<KeyboardEvent> = new HandlerList();
  private readonly wheelHandlers: Veto<WheelEvent> = new HandlerList();
  private readonly candleHandlers = new HandlerList<
    [readonly Candle[], CandlesKind]
  >();
  private readonly crosshairHandlers = new HandlerList<[MouseEventParams]>();
  private readonly seriesHandlers = new HandlerList<[ISeriesApi<SeriesType>]>();
  private priceVisible = true;
  private tool: Tool = 'cursor';
  private input: { stop(): void; release(): void } = {
    stop: () => undefined,
    release: () => undefined,
  };
  private destroyed = false;

  constructor(
    private readonly container: HTMLElement,
    options: TradeChartOptions,
    private readonly events: TradeChartEvents = {},
  ) {
    this.palette = options.palette;
    this.display = { ...DEFAULT_DISPLAY, ...options.display };
    this.texts = mergeTexts(DEFAULT_TEXTS, options.texts);
    // Read here, not at module load: the module must import on a server.
    this.timeZone =
      options.timeZone ?? new Intl.DateTimeFormat().resolvedOptions().timeZone;
    this.timeframeSeconds = options.timeframeSeconds;
    this.precision = options.precision;
    this.chartType = options.chartType ?? 'candles';
    this.features = { ...DEFAULT_FEATURES, ...options.features };
    this.chart = createCoreChart(container, this.display.marginRight);
    this.layer = new PriceLayer(
      this.chart,
      () => this.priceLook(),
      (series) => this.seriesHandlers.emit(series),
    );
    this.core = new CorePrimitives(this.layer.candleSeries);
    this.markers = createSeriesMarkers(this.layer.candleSeries, [], {
      autoScale: false,
    });
    this.watermark = this.createWatermark();
    [
      this.extensions,
      this.alerts,
      this.drawings,
      this.indicators,
      this.compare,
      this.footprint,
    ] = this.createWiring();
    this.setUp();
  }

  setCandles(next: readonly Candle[]): void {
    const previous = this.candles;
    const kind = candlesKind(previous, next);
    this.candles = next;
    this.core.setCandles(next);
    if (kind !== 'tick') this.setClock();
    if (kind === 'tick' || kind === 'append') this.layer.updateTail();
    else this.replaceData(previous.length, kind);
    // Called here, not through `onCandles`: the indicators follow the price series, whatever
    // order the handlers were added in.
    const update = this.indicators.candlesChanged(kind);
    this.compare.candlesChanged(kind);
    this.candleHandlers.emit(next, kind);
    this.footprint.refresh();
    this.reportLatestVisible(this.chart.timeScale().getVisibleLogicalRange());
    if (update) this.events.onIndicatorsUpdate?.(update);
    this.emitLatest();
  }

  setPalette(palette: ChartPalette): void {
    // An unchanged palette must not rebuild every series.
    if (JSON.stringify(palette) === JSON.stringify(this.palette)) return;
    this.palette = palette;
    this.applyPalette();
    this.footprint.refresh();
    this.alerts.refresh();
    if (this.indicators.repaint()) this.indicatorsUpdated('full');
  }

  setDisplay(display: Partial<ChartDisplay>): void {
    this.display = { ...this.display, ...display };
    // Hidden weekends move the labels and the breaks, and drop the shading.
    if ('offSessionBars' in display) this.setClock();
    this.applyDisplay();
    this.alerts.refresh();
    this.drawings.refresh();
    if ('upColor' in display || 'downColor' in display) this.applyPalette();
  }

  setTexts(texts: Partial<ChartTexts>): void {
    this.texts = mergeTexts(this.texts, texts);
    this.applyTexts();
    this.drawings.refresh();
  }

  setTimeZone(timeZone: string): void {
    this.timeZone = timeZone;
    this.setClock();
    this.applyLocalization();
  }

  setTimeframe(seconds: number): void {
    this.timeframeSeconds = seconds;
    this.setClock();
    // A measurement taken on the old bars would stay on screen.
    this.drawings.clearMeasure();
    this.drawings.refresh();
    this.chart.applyOptions({
      timeScale: { timeVisible: seconds < DAY_SECONDS, secondsVisible: false },
    });
    this.applyLocalization();
  }

  setPrecision(precision: number): void {
    this.precision = precision;
    this.layer.applyFormat();
    this.footprint.refresh();
  }

  setChartType(type: ChartType): void {
    if (type === this.chartType) return;
    this.chartType = type;
    this.layer.rebuild();
    this.footprint.refresh();
  }

  setFeatures(features: Partial<CoreFeatures>): void {
    this.features = { ...this.features, ...features };
    this.layer.sync();
    this.syncWheel();
    this.applyExtras();
    this.renderWatermark();
    if (this.syncFeatures()) this.indicatorsUpdated('full');
  }

  setMarkers(markers: readonly ChartMarker[]): void {
    this.markers.setMarkers(seriesMarkers(markers));
  }

  /**
   * Shows or hides the price, as the legend's eye button does: the candles go see-through
   * (they stay on the scale, with the primitives and markers on them), the series of another
   * chart type goes off, and the last price, the high/low lines and the countdown go too.
   */
  setPriceVisible(visible: boolean): void {
    if (visible === this.priceVisible) return;
    this.priceVisible = visible;
    this.layer.applyLook();
    this.applyExtras();
    this.footprint.refresh();
  }

  setPriceLines(lines: readonly ChartPriceLine[]): void {
    this.priceLines.forEach((line) =>
      this.layer.candleSeries.removePriceLine(line),
    );
    // One line per id: a repeated id replaces the earlier one.
    const byId = new Map(lines.map((line) => [line.id, line]));
    this.priceLines = [...byId.values()].map((line) =>
      this.layer.candleSeries.createPriceLine({
        id: line.id,
        price: line.price,
        color: line.color,
        title: line.title ?? '',
        lineStyle: LINE_STYLES[line.dash ?? 'dashed'],
        lineWidth: toLineWidth(line.width ?? 1),
        axisLabelVisible: true,
      }),
    );
  }

  setAlerts(alerts: readonly ChartAlert[]): void {
    this.alerts.setAlerts(alerts);
  }

  setSelectedAlert(id: string | null): void {
    this.alerts.setSelected(id);
  }

  /** The alert whose line is at `y`; null when alerts are off or `y` is below the main pane. */
  alertIdAt(y: number): string | null {
    return this.alerts.alertIdAt(y);
  }

  /**
   * The live bars of the volume footprint, newest last; drawn while `features.footprint` is on
   * and the chart type is `footprint`.
   */
  setFootprint(bars: readonly FootprintBar[]): void {
    this.footprint.setBars(bars);
  }

  /** The drawings on the main pane; nothing is drawn while `features.drawings` is off. */
  setDrawings(drawings: readonly ChartDrawing[]): void {
    this.drawings.setDrawings(drawings);
  }

  /** The drawing that shows its handles, or null for none. */
  setSelectedDrawing(id: string | null): void {
    this.drawings.setSelected(id);
  }

  /**
   * The drawing at a point of the main pane; null when drawings are off or nothing is there.
   * `x` and `y` are pixels from the top-left corner of `chart.chartElement()`, the frame of
   * pointer hits. `MouseEventParams.point` is in the pixels of the pane it is over, from that
   * pane's top-left corner: the same frame on the main pane while no left price scale shows. A
   * host with client coordinates subtracts `chartElement().getBoundingClientRect()` first.
   */
  drawingAt(x: number, y: number): string | null {
    return this.drawings.drawingAt(x, y);
  }

  /** What a click does; changing it drops the points placed so far (`onPendingChange(0)`). */
  setTool(tool: Tool): void {
    this.tool = tool;
    this.drawings.setTool(tool);
  }

  /** Ends an open path, as Enter does; with fewer than two points it does nothing. */
  finishPending(): void {
    this.drawings.finishPending();
  }

  /** Drops the points placed so far for the drawing in progress. */
  cancelPending(): void {
    this.drawings.cancelPending();
  }

  /**
   * What Esc on the chart does: removes the measurement, so alert lines take presses again, and
   * drops the pending points (`onPendingChange(0)` when there were any). A host that listens to
   * Esc on the window (pressed in a dialog, a text field or on a hidden tab) calls
   * `clearMeasure()` instead, so a half-placed drawing survives.
   */
  cancelInteraction(): void {
    this.drawings.cancelInteraction();
  }

  /**
   * Removes only the measurement, so alert lines take presses again; the pending points stay
   * and `onPendingChange` is not called. For a host's Esc listener on the window.
   */
  clearMeasure(): void {
    this.drawings.clearMeasure();
  }

  /**
   * A one-point line where the pointer is, as Alt+H, V or J do; false when the pointer is not
   * over the main pane (the host may then switch to the tool instead).
   */
  drawAtPointer(
    kind: Extract<DrawingKind, 'hline' | 'vline' | 'hray'>,
  ): boolean {
    return this.drawings.drawAtPointer(kind);
  }

  /**
   * The host's indicators, hidden ones included (they draw nothing and have no pane); nothing
   * is drawn while `features.indicators` is off. Every change of the bars but a tick or a new
   * bar computes the visible ones again; a tick or a new bar updates their live bar.
   */
  setIndicators(list: readonly ChartIndicator[]): void {
    if (this.indicators.setIndicators(list)) this.indicatorsUpdated('full');
  }

  /** Computes these indicators again now, after data of the host they use changed. */
  refreshIndicators(ids: readonly string[]): void {
    if (this.indicators.refreshIndicators(ids)) this.indicatorsUpdated('full');
  }

  /**
   * The instruments drawn as lines next to the price; a hidden one draws nothing. Their closes
   * sit on the chart's own bars. Nothing is drawn while `features.compare` is off.
   */
  setCompare(entries: readonly CompareEntry[]): void {
    this.compare.setCompare(entries);
  }

  /** The closes of the drawn compared lines on the loaded bars, for an export say. */
  comparedCloses(): {
    key: string;
    points: { time: number; value: number }[];
  }[] {
    return this.compare.comparedCloses();
  }

  /** The visible indicators' outputs on the loaded bars, for an export say. */
  indicatorOutputs(): { id: string; outputs: IndicatorOutput[] }[] {
    return this.indicators.outputs();
  }

  /** Elements of the indicator panes under the main one, top to bottom. */
  indicatorPaneElements(): HTMLElement[] {
    return this.indicators.paneElements();
  }

  setAutoScale(autoScale: boolean): void {
    this.chart.priceScale('right').applyOptions({ autoScale });
    this.reportAutoScale();
  }

  /** Scrolls back to the newest bar, keeping the zoom and the right margin. */
  scrollToLatest(): void {
    this.chart.timeScale().scrollToPosition(this.marginBars(), false);
  }

  /**
   * Puts the bar a moment falls in (the newest one at or before it, the oldest when there is
   * none) in the middle of the view, keeping the zoom. A moment past the newest bar scrolls to
   * the newest one.
   */
  goToTime(time: number): void {
    const last = this.candles.at(-1);
    if (!last) return;
    if (time >= last.time) {
      this.scrollToLatest();
      return;
    }
    const index = Math.max(0, barIndexAt(this.candles, time));
    const range = this.chart.timeScale().getVisibleLogicalRange();
    const half = range ? (range.to - range.from) / 2 : 50;
    this.chart.timeScale().setVisibleLogicalRange({
      from: index - half,
      to: index + half,
    });
  }

  /** Default zoom, newest bars in view and the price scale back on auto, at once. */
  resetView(): void {
    const timeScale = this.chart.timeScale();
    timeScale.resetTimeScale();
    timeScale.applyOptions({ barSpacing: OPENING_BAR_SPACING });
    timeScale.scrollToPosition(this.marginBars(OPENING_BAR_SPACING), false);
    this.setAutoScale(true);
  }

  /** Shows the crosshair on the bar open at `time` (another chart's pointer), or hides it. */
  showCrosshairAt(time: number | null): void {
    const candle =
      time === null ? undefined : this.candles[barIndexAt(this.candles, time)];
    if (!candle) {
      this.chart.clearCrosshairPosition();
      return;
    }
    this.chart.setCrosshairPosition(
      candle.close,
      toTime(candle.time),
      this.layer.candleSeries,
    );
  }

  /**
   * The crosshair's label on the time scale for a bar time, as the chart draws it: weekday,
   * date and (below daily bars) time of day in the chart's time zone; daily and longer bars
   * are labeled in UTC.
   */
  formatCrosshairTime(
    time: number,
    context: LabelContext = this.labelContext(),
  ): string {
    return crosshairLabel(time, context);
  }

  /** The chart as an image, without the crosshair. */
  screenshot(): HTMLCanvasElement {
    return this.chart.takeScreenshot(true, false);
  }

  /** The loaded bars as table columns: time as the labels show it, prices and volume. */
  exportColumns(): { header: string[]; rows: (string | number)[][] } {
    return {
      header: ['Time', 'Open', 'High', 'Low', 'Close', 'Volume'],
      rows: this.candles.map((candle) => [
        formatDateTime(candle.time, this.labelZone()),
        candle.open,
        candle.high,
        candle.low,
        candle.close,
        candle.volume,
      ]),
    };
  }

  /** Takes the chart off the container; a second call does nothing. */
  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.input.stop();
    this.wheel?.detach();
    this.wheel = null;
    this.detachFeatures();
    this.layer.detach();
    this.core.detach();
    this.markers.detach();
    this.watermark.detach();
    [
      ...Object.values(this.pointerHandlers),
      this.keyHandlers,
      this.wheelHandlers,
      this.candleHandlers,
      this.crosshairHandlers,
      this.seriesHandlers,
    ].forEach((list) => list.clear());
    this.chart.remove();
    this.container.classList.remove(CONTAINER_CLASS);
  }

  private detachFeatures(): void {
    this.alerts.sync(false);
    this.drawings.sync(false);
    this.indicators.sync(false);
    this.compare.sync(false);
    this.footprint.sync(false);
  }

  private setUp(): void {
    this.container.classList.add(CONTAINER_CLASS);
    this.input = this.listen();
    this.core.attach(this.chart);
    this.layer.sync();
    this.applyPalette();
    this.applyDisplay();
    this.syncFeatures();
    // The series of a chart type other than candles, built once here; themes only recolor it.
    this.layer.rebuild();
    this.applyTexts();
    this.setTimeframe(this.timeframeSeconds);
    this.setTimeZone(this.timeZone);
    this.syncWheel();
    this.chart.subscribeCrosshairMove(this.onCrosshairMove);
    this.chart.timeScale().subscribeVisibleLogicalRangeChange(this.onRange);
  }

  private priceLook(): PriceLook {
    return {
      candles: this.candles,
      chartType: this.chartType,
      display: this.display,
      palette: this.palette,
      precision: this.precision,
      priceVisible: this.priceVisible,
      roundPrices: this.features.roundPrices,
      volume: this.features.volume,
    };
  }

  private createWatermark() {
    const mainPane = this.chart.panes()[0];
    if (!mainPane) throw new Error('Chart has no pane');
    return createTextWatermark(mainPane, {
      visible: false,
      horzAlign: 'center',
      vertAlign: 'center',
      lines: [],
    });
  }

  private createExtensions(): ChartExtensions {
    const pointer = this.pointerHandlers;
    return {
      chart: this.chart,
      container: this.container,
      priceSeries: () => this.layer.priceSeries(),
      volumeSeries: () => this.layer.volumeSeries(),
      candles: () => this.candles,
      attachPrimitive: (primitive) => this.layer.attachPrimitive(primitive),
      addPane: (stretch) => this.addPane(stretch),
      onPointer: (type, handler) => pointer[type].add(handler),
      onKey: (handler) => this.keyHandlers.add(handler),
      onWheel: (handler) => this.wheelHandlers.add(handler),
      onCandles: (handler) => this.candleHandlers.add(handler),
      onCrosshairMove: (handler) => this.crosshairHandlers.add(handler),
      onPriceSeriesChange: (handler) => this.seriesHandlers.add(handler),
      priceAt: (x, y) => this.priceAt(x, y),
      timeAt: (x) => this.timeAt(x),
      releaseInput: () => this.input.release(),
    };
  }

  /**
   * The extensions, and the alerts, drawings and indicators features on them. They register
   * their pointer handlers here, in this order and before any host handler: a press on an alert
   * line, a press that grabs a drawing and a double-click on a drawing are theirs alone, and an
   * indicator line takes only a double-click neither of them took.
   */
  private createWiring(): Wiring {
    const extensions = this.createExtensions();
    const alerts = this.createAlerts(extensions);
    const drawings = this.createDrawings(extensions);
    return [
      extensions,
      alerts,
      drawings,
      new IndicatorsFeature({
        extensions,
        levelColor: () => this.palette.level,
        events: () => this.events,
        tool: () => this.tool,
        drawingAt: (x, y) => drawings.drawingAt(x, y),
        alertIdAt: (y) => alerts.alertIdAt(y),
      }),
      new CompareFeature({ extensions, events: () => this.events }),
      new FootprintFeature({
        extensions: this.rankedExtensions(extensions, PRIMITIVE_RANK.footprint),
        state: () => ({
          chartType: this.chartType,
          priceVisible: this.priceVisible,
          precision: this.precision,
          palette: this.palette,
        }),
      }),
    ];
  }

  /** The features outside the core, each on or off by `features`; true when indicators changed. */
  private syncFeatures(): boolean {
    this.alerts.sync(this.features.priceAlerts);
    this.drawings.sync(this.features.drawings);
    this.compare.sync(this.features.compare);
    this.footprint.sync(this.features.footprint);
    return this.indicators.sync(this.features.indicators);
  }

  /** Tells the host, after the indicators were drawn again outside a change of the bars. */
  private indicatorsUpdated(kind: IndicatorsUpdateKind): void {
    this.events.onIndicatorsUpdate?.(kind);
    this.emitLatest();
  }

  /**
   * The extensions for one of the core's features: its primitive goes in at its rank, so alerts
   * stay under the drawings whichever was turned on first.
   */
  private rankedExtensions(
    extensions: ChartExtensions,
    rank: number,
  ): ChartExtensions {
    return {
      ...extensions,
      attachPrimitive: (primitive) =>
        this.layer.attachPrimitive(primitive, rank),
    };
  }

  private createAlerts(extensions: ChartExtensions): AlertsFeature {
    return new AlertsFeature({
      extensions: this.rankedExtensions(extensions, PRIMITIVE_RANK.priceAlerts),
      events: () => this.events,
      state: () => ({
        palette: this.palette,
        display: this.display,
        precision: this.precision,
        paneHeight: this.chart.panes()[0]?.getHeight() ?? 0,
        paneWidth: this.chart.timeScale().width(),
      }),
      inputAllowed: () => this.drawings.alertInput(),
    });
  }

  private createDrawings(extensions: ChartExtensions): DrawingsFeature {
    return new DrawingsFeature({
      extensions: this.rankedExtensions(extensions, PRIMITIVE_RANK.drawings),
      events: () => this.events,
      state: () => ({
        barSeconds: this.timeframeSeconds,
        skipWeekends: this.skipsWeekends(),
        paneHeight: this.chart.panes()[0]?.getHeight() ?? 0,
        paneWidth: this.chart.timeScale().width(),
        magnet: this.display.drawingMagnet,
        measureBars: this.texts.measureBars,
      }),
      alertInputChanged: () => this.alerts.refresh(),
    });
  }

  private listen(): { stop(): void; release(): void } {
    return listenDom({
      container: this.container,
      pointer: this.pointerHandlers,
      key: this.keyHandlers,
      wheel: this.wheelHandlers,
      hit: (event) => this.hit(event),
      coreWheel: (event) => {
        if (this.wheel?.handle(event)) this.reportAutoScale();
      },
      lockInput: (locked) => this.lockInput(locked),
      pointerLeft: () => this.events.onCrosshairTime?.(null),
      scaleInput: () => this.reportAutoScale(),
    });
  }

  /** An extension holds a press: no panning or zooming until it ends. */
  private lockInput(locked: boolean): void {
    const handleScale = this.wheel ? { ...WHEEL_HANDLE_SCALE } : true;
    this.chart.applyOptions({
      handleScroll: !locked,
      handleScale: locked ? false : handleScale,
    });
  }

  private hit(event: MouseEvent): PointerHit {
    const bounds = this.chart.chartElement().getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    return { x, y, time: this.timeAt(x), price: this.priceAt(x, y), event };
  }

  private addPane(stretch = 1): { index: number; remove(): void } {
    const pane = this.chart.addPane(true);
    pane.setStretchFactor(stretch);
    this.chart.panes()[0]?.setStretchFactor(MAIN_PANE_STRETCH);
    // The vertical grid lines go into the new pane as well.
    this.core.addGrid(this.chart);
    return {
      index: pane.paneIndex(),
      // A second call, or one after `destroy()`, does nothing.
      remove: once(() => {
        if (!this.destroyed) this.chart.removePane(pane.paneIndex());
      }),
    };
  }

  private priceAt(x: number, y: number): number | null {
    const timeScale = this.chart.timeScale();
    const paneHeight = this.chart.panes()[0]?.getHeight() ?? 0;
    // The row at `paneHeight` is the separator (or the time scale), outside the main pane.
    if (x < 0 || y < 0 || x > timeScale.width() || y >= paneHeight) return null;
    return this.layer.candleSeries.coordinateToPrice(y);
  }

  private timeAt(x: number): number | null {
    const timeScale = this.chart.timeScale();
    return (
      timeToSeconds(timeScale.coordinateToTime(x) ?? undefined) ??
      extrapolateTime(
        this.candles,
        timeScale.coordinateToLogical(x) ?? undefined,
        this.timeframeSeconds,
        this.skipsWeekends(),
      )
    );
  }

  /** The right margin in bars of the given width, the current one by default. */
  private marginBars(
    barSpacing = this.chart.timeScale().options().barSpacing,
  ): number {
    return (this.display.marginRight * MARGIN_UNIT_PX) / barSpacing;
  }

  /** Other bars: everything is sent again, and older history keeps the view on the same bars. */
  private replaceData(previousLength: number, kind: CandlesKind): void {
    const next = this.candles;
    // Another instrument or interval loads: a range set by hand was for the old one.
    if (next.length === 0) this.setAutoScale(true);
    const timeScale = this.chart.timeScale();
    const range =
      kind === 'prepend' ? timeScale.getVisibleLogicalRange() : null;
    this.layer.setData();
    if (range) {
      const added = next.length - previousLength;
      timeScale.setVisibleLogicalRange({
        from: range.from + added,
        to: range.to + added,
      });
    } else if (next.length > 0) timeScale.scrollToRealTime();
  }

  private setClock(): void {
    this.core.setClock({
      candles: this.candles,
      timeframeSeconds: this.timeframeSeconds,
      timeZone: this.labelZone(),
      skipWeekends: this.skipsWeekends(),
    });
  }

  /**
   * The zone the bars are labeled in: the chart's zone below daily bars, UTC from daily bars
   * up, since a daily bar is a UTC day and the day before would show in zones west of UTC.
   */
  private labelZone(): string {
    return this.timeframeSeconds >= DAY_SECONDS ? 'UTC' : this.timeZone;
  }

  /** Whether the host hides the weekend bars on this timeframe. */
  private skipsWeekends(): boolean {
    return skipsWeekends(this.display.offSessionBars, this.timeframeSeconds);
  }

  private applyPalette(): void {
    const p = this.palette;
    this.chart.applyOptions(paletteOptions(p));
    this.core.applyPalette(p, this.layer.colors(), this.display);
    this.layer.repaint();
    this.renderWatermark();
  }

  /** Everything of the display that is not a color of the theme. */
  private applyDisplay(): void {
    const d = this.display;
    this.chart.applyOptions(displayOptions(d));
    this.core.applyDisplay(d, this.palette);
    this.applyScales(d);
    this.applyExtras();
    this.layer.applyLook();
    this.layer.syncGradient();
    this.renderWatermark();
  }

  private applyScales(d: ChartDisplay): void {
    const right = this.chart.priceScale('right');
    const mode = SCALE_MODES[d.scaleMode];
    if (mode !== right.options().mode) {
      right.applyOptions({ mode });
      // A range set by hand is in the units of the previous mode.
      this.setAutoScale(true);
    }
    right.applyOptions({
      scaleMargins: { top: d.marginTop / 100, bottom: d.marginBottom / 100 },
    });
    this.layer.applyVolumeMargins();
    this.chart.applyOptions({ timeScale: { rightOffset: this.marginBars() } });
  }

  /** The high/low lines and the bar countdown, by the display and the features. */
  private applyExtras(): void {
    this.core.applyExtras(this.display, this.features, this.priceVisible);
  }

  private applyTexts(): void {
    this.core.applyTexts(this.texts);
    this.applyLocalization();
  }

  /** What the crosshair's time label depends on. */
  private labelContext(): LabelContext {
    return {
      weekdays: this.texts.weekdays,
      timeZone: this.labelZone(),
      timeframeSeconds: this.timeframeSeconds,
    };
  }

  /** New formatter functions make the time scale redraw its labels. */
  private applyLocalization(): void {
    const context = this.labelContext();
    this.chart.applyOptions({
      localization: {
        timeFormatter: (time: Time) =>
          this.formatCrosshairTime(timeToSeconds(time) ?? 0, context),
      },
    });
  }

  private renderWatermark(): void {
    const text = this.features.watermark;
    this.watermark.applyOptions({
      visible: this.display.watermark && text !== null,
      lines: [
        {
          text: text ?? '',
          color: this.palette.watermark,
          fontSize: WATERMARK_SIZE,
        },
      ],
    });
  }

  private syncWheel(): void {
    if (this.features.wheelZoom === (this.wheel !== null)) return;
    if (this.wheel) {
      this.wheel.detach();
      this.wheel = null;
      return;
    }
    this.wheel = createWheelZoom(this.chart, {
      lastIndex: () => this.candles.length - 1,
      rightOffset: () => this.marginBars(),
    });
  }

  /** Dragging or zooming the price scale turns auto off without any event, so check after input. */
  private reportAutoScale(): void {
    const { autoScale } = this.chart.priceScale('right').options();
    if (autoScale === this.autoScale) return;
    this.autoScale = autoScale;
    this.events.onAutoScaleChange?.(autoScale);
  }

  private reportLatestVisible(range: LogicalRange | null): void {
    // The newest bar is in view while the right edge is at or past it.
    const visible = !range || range.to >= this.candles.length - 1;
    if (visible === this.latestVisible) return;
    this.latestVisible = visible;
    this.events.onLatestVisible?.(visible);
  }

  private readonly onRange = (range: LogicalRange | null): void => {
    if (range && range.from < LOAD_MORE_THRESHOLD && this.candles.length > 0)
      this.events.onNeedMore?.();
    this.reportLatestVisible(range);
    this.core.setRange(range);
    this.compare.rangeChanged();
    this.layer.syncGradient();
  };

  private readonly onCrosshairMove = (param: MouseEventParams): void => {
    const indicatorValues = this.indicators.crosshairMoved(param);
    this.compare.crosshairMoved(param);
    this.crosshairHandlers.emit(param);
    this.showFutureTime(param);
    const time = timeToSeconds(param.time);
    // Only the user's own pointer is passed on, not a crosshair set from another chart.
    if (param.sourceEvent && time !== null) this.events.onCrosshairTime?.(time);
    if (time === null || !param.point) {
      this.emitLatest();
      return;
    }
    this.events.onCrosshair?.({
      candle: candleOpenAt(this.candles, time),
      time,
      indicatorValues,
    });
  };

  /** The time label under a pointer right of the newest bar. */
  private showFutureTime({ point, logical }: MouseEventParams): void {
    const last = this.candles.at(-1);
    const bars = Math.round(logical ?? 0) - (this.candles.length - 1);
    if (!point || !last || bars <= 0 || !this.display.crosshair) {
      this.core.setFuturePoint(null);
      return;
    }
    const time = timeAfter(
      last.time,
      bars,
      this.timeframeSeconds,
      this.skipsWeekends(),
    );
    this.core.setFuturePoint({
      last: last.time,
      bars,
      text: this.formatCrosshairTime(time),
    });
  }

  private emitLatest(): void {
    this.events.onCrosshair?.({
      candle: this.candles.at(-1) ?? null,
      time: null,
      indicatorValues: this.indicators.latestValues(),
    });
  }
}
