import type {
  IChartApi,
  ISeriesApi,
  ISeriesPrimitive,
  MouseEventParams,
  SeriesType,
  Time,
} from 'lightweight-charts';
import type { DrawingKind, DrawingPoint, PatternBar } from '../drawings/model';
import type { ChartPalette } from '../palette';
import type {
  Candle,
  ChartAlert,
  ChartDisplay,
  ChartTexts,
  ChartType,
  LineDash,
} from '../types';

/** Step-1 switches; the core parts (time scale, crosshair, primitives) are always on. */
export interface CoreFeatures {
  /** Volume histogram under the price; default true. */
  volume: boolean;
  /** TradingView wheel zoom; false leaves the library's own wheel. Default true. */
  wheelZoom: boolean;
  /** Lines at the highest high and the lowest low; default true. */
  highLow: boolean;
  /** Time left to the bar close on the price axis; default true. */
  barCountdown: boolean;
  /** Labels at round price levels on the price axis; default true. */
  roundPrices: boolean;
  /** Text behind the candles, or null for none; default null. */
  watermark: string | null;
  /** Price alert lines with the "+" by the price scale; default false. */
  priceAlerts: boolean;
  /** Drawings given with `setDrawings` on the main pane; default false. */
  drawings: boolean;
  /** Indicators given with `setIndicators`, on the price pane and in panes under it; default false. */
  indicators: boolean;
  /** Instruments given with `setCompare`, drawn as lines on the price scale; default false. */
  compare: boolean;
  /** The volume footprint given with `setFootprint`, drawn while the chart type is `footprint`; default false. */
  footprint: boolean;
}

export const DEFAULT_FEATURES: CoreFeatures = {
  volume: true,
  wheelZoom: true,
  highLow: true,
  barCountdown: true,
  roundPrices: true,
  watermark: null,
  priceAlerts: false,
  drawings: false,
  indicators: false,
  compare: false,
  footprint: false,
};

export interface TradeChartOptions {
  palette: ChartPalette;
  display?: Partial<ChartDisplay>;
  texts?: Partial<ChartTexts>;
  /** IANA name; default the zone of the browser. Daily and longer bars are labeled in UTC, which assumes each bar's time falls within its own UTC day; a source that stamps daily bars at local midnight east of UTC shows every date one day early. */
  timeZone?: string;
  timeframeSeconds: number;
  precision: number;
  /** Default `candles`. */
  chartType?: ChartType;
  features?: Partial<CoreFeatures>;
}

export interface CrosshairInfo {
  /** The bar under the pointer, or the newest one when the pointer is off the bars. */
  candle: Candle | null;
  /** Bar time under the pointer, or null. */
  time: number | null;
  /**
   * Values of each visible indicator by id, one per output that has one: under the pointer
   * while it is on a bar, else on the newest bar. Empty while `features.indicators` is off.
   */
  indicatorValues: Record<string, number[]>;
}

/**
 * What an indicator update redrew: everything (`full`, after a rebuild or a refresh), the
 * live bar of a bar just added (`bar`), or the live bar on a tick (`tick`).
 */
export type IndicatorsUpdateKind = 'full' | 'bar' | 'tick';

/** Where the "+" by the price scale was clicked: the price and the point in container pixels. */
export interface AlertPlusPoint {
  time: number;
  price: number;
  x: number;
  y: number;
}

export interface TradeChartEvents {
  onCrosshair?(info: CrosshairInfo): void;
  /** The user's own pointer time, for other charts to follow; null when it leaves. */
  onCrosshairTime?(time: number | null): void;
  /** The view nears the oldest bar: time to load older history. */
  onNeedMore?(): void;
  onLatestVisible?(visible: boolean): void;
  onAutoScaleChange?(autoScale: boolean): void;
  /** The "+" by the price scale was clicked; `time` is the bar under `x`, the newest when none. */
  onAlertPlus?(at: AlertPlusPoint): void;
  onAlertRemove?(id: string): void;
  onAlertMove?(id: string, price: number): void;
  onAlertSelect?(id: string | null): void;
  /** Double-click on an alert line. */
  onAlertEdit?(id: string): void;
  /** A click with the `alert` tool on the main pane: the price under the pointer, no magnet. */
  onAlertAdd?(price: number): void;
  /**
   * Text of the hover label; default `Alert <price>`. Read when the chart is created (React
   * reads it once at creation), so a later change of the prop does not add or remove it.
   */
  alertLabel?(alert: ChartAlert): string;
  /** A drawing tool placed its last point; `bars` are the copied bars of a bars pattern. */
  onDrawingAdd?(
    kind: DrawingKind,
    points: DrawingPoint[],
    bars?: PatternBar[],
  ): void;
  /** A click with the cursor on a drawing, or off every drawing (null). */
  onDrawingSelect?(id: string | null): void;
  /** Double-click on a drawing. */
  onDrawingEdit?(id: string): void;
  /** A drawing (or one of its points) was dragged to a new place; once, when the drag ends. */
  onDrawingMove?(id: string, points: DrawingPoint[]): void;
  /**
   * Points placed so far for the drawing in progress; 0 when it ends or is dropped (not when
   * the chart goes away or the drawings go off).
   */
  onPendingChange?(count: number): void;
  /**
   * The indicators were drawn again; fired after the chart's own work for the update (series
   * written, latest values stored) and before `onCrosshair` reports the latest values.
   */
  onIndicatorsUpdate?(kind: IndicatorsUpdateKind): void;
  /** Double-click with the cursor near an indicator line, in the line's own pane. */
  onIndicatorEdit?(id: string): void;
  /**
   * Percent change of each drawn compared line, by entry key, as the chart shows it: from the
   * first bar in view to the bar under the pointer (the newest one off the bars). Fired on new
   * lines and bars, a range change and a pointer move to another bar.
   */
  onCompareChange?(changes: Record<string, number>): void;
}

export interface ChartMarker {
  time: number;
  position: 'aboveBar' | 'belowBar' | 'inBar';
  shape: 'arrowUp' | 'arrowDown' | 'circle' | 'square';
  color: string;
  text?: string;
  /** Shape size; 0 leaves a text alone as a label. Default the library's, 1. */
  size?: number;
}

export interface ChartPriceLine {
  id: string;
  price: number;
  color: string;
  title?: string;
  dash?: LineDash;
  width?: number;
}

/** A pointer event on the chart in container pixels, with the time and price under it. */
export interface PointerHit {
  x: number;
  y: number;
  time: number | null;
  price: number | null;
  event: PointerEvent | MouseEvent;
}

export type PointerKind = 'down' | 'move' | 'up' | 'click' | 'dblclick';

/** How new candles relate to the shown ones. */
export type CandlesKind = 'reset' | 'tick' | 'append' | 'prepend';

/**
 * What a feature outside the core (indicators, drawings, alerts) plugs into. Every handler that
 * returns `true` has handled the event, and the core skips its own default for it.
 */
export interface ChartExtensions {
  readonly chart: IChartApi;
  readonly container: HTMLElement;
  /** The series that draws the price; it changes on `setChartType`. */
  priceSeries(): ISeriesApi<SeriesType>;
  volumeSeries(): ISeriesApi<'Histogram'> | null;
  candles(): readonly Candle[];
  /** Attached to the price series, and again to each new one after a rebuild. */
  attachPrimitive(primitive: ISeriesPrimitive<Time>): () => void;
  addPane(stretch?: number): { index: number; remove(): void };
  onPointer(
    type: PointerKind,
    handler: (hit: PointerHit) => boolean | void,
  ): () => void;
  onKey(handler: (event: KeyboardEvent) => boolean | void): () => void;
  /** Runs before the core wheel zoom. */
  onWheel(handler: (event: WheelEvent) => boolean | void): () => void;
  onCandles(
    handler: (candles: readonly Candle[], kind: CandlesKind) => void,
  ): () => void;
  onCrosshairMove(handler: (param: MouseEventParams) => void): () => void;
  onPriceSeriesChange(
    handler: (series: ISeriesApi<SeriesType>) => void,
  ): () => void;
  /** Price on the main pane at container pixels, or null outside it. */
  priceAt(x: number, y: number): number | null;
  /** Bar time at a container x, also right of the newest bar. */
  timeAt(x: number): number | null;
  /**
   * Ends a press taken by an `onPointer('down')` handler early: pan and zoom work again before
   * the next `pointerup`. A `pointercancel` and the window losing the focus do the same.
   * Extensions get no `up` pointer event on such a release, so an extension that tracks a drag
   * must end it itself.
   */
  releaseInput(): void;
}
