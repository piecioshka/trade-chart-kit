import './styles.css';

export const VERSION: string = __KIT_VERSION__;

export { CHART_PALETTES, colorWithOpacity, contrastText, mix } from './palette';
export type { ChartPalette } from './palette';
export { DEFAULT_DISPLAY, DEFAULT_TEXTS } from './types';
export type {
  Candle,
  ChartDisplay,
  ChartTexts,
  ChartTime,
  ChartType,
  HighLowRange,
  LineDash,
  ScaleMode,
} from './types';
export {
  formatDateTime,
  localDayStart,
  zoneOffsetSeconds,
} from './time/timeZone';
export { TimeLabels } from './primitives/timeLabels';
export { FutureTimeLabel } from './primitives/futureTimeLabel';
export type { FuturePoint } from './primitives/futureTimeLabel';
export { HighLowLines, barsInRange, highLow } from './primitives/highLow';
export type { HighLow, LogicalRange } from './primitives/highLow';
export {
  BarCountdownPrimitive,
  formatCountdown,
  labelTextColor,
} from './primitives/barCountdown';
export { RoundPricesPrimitive, roundPrices } from './primitives/roundPrices';
export { PriceZoom } from './math/priceZoom';
export {
  CHART_TYPES,
  CHART_TYPE_GROUPS,
  heikinAshi,
  isChartType,
} from './math/chartTypes';
export {
  averageClose,
  candleUpdateKind,
  closedBarsOf,
  extrapolateTime,
  nextHeikinAshi,
  padPrice,
  sameClosedBars,
  scaleFormat,
  timeToSeconds,
  toLineWidth,
  zoomPriceRange,
} from './math/chartControllerMath';
export type { ClosedBars, PriceRange } from './math/chartControllerMath';
export { logicalToX, xToLogical } from './math/logicalPosition';
export { createCrosshairBus } from './math/crosshairBus';
export type { CrosshairBus } from './math/crosshairBus';
export {
  FUTURE_SHARE,
  MAX_WHEEL_STEP,
  MIN_VISIBLE_BARS,
  WHEEL_ZOOM,
  WHEEL_ZOOM_RATE,
  clampRight,
  cursorLogical,
  futureLimit,
  wheelIntent,
  wheelPixels,
  zoomSpan,
} from './wheelZoom';
export type { Span, ZoomBounds } from './wheelZoom';
export {
  SessionBreaksPrimitive,
  hasSessionBreaks,
  sessionBreakIndexes,
} from './time/sessionBreaks';
export { WeekendsPrimitive } from './time/weekends';
export { TradeChartCore } from './core/TradeChartCore';
export { DEFAULT_FEATURES } from './core/types';
export type {
  CandlesKind,
  ChartExtensions,
  ChartMarker,
  ChartPriceLine,
  CoreFeatures,
  CrosshairInfo,
  PointerHit,
  PointerKind,
  TradeChartEvents,
  TradeChartOptions,
} from './core/types';
export { candlesKind } from './core/candleUpdates';
export { TradeChart } from './react/TradeChart';
export type { TradeChartProps } from './react/TradeChart';
export { ChartLegend } from './react/ChartLegend';
export type { ChartLegendProps } from './react/ChartLegend';
export { useTradeChart } from './react/useTradeChart';
