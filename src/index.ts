export const VERSION: string = __KIT_VERSION__;

export { CHART_PALETTES, colorWithOpacity, contrastText, mix } from './palette';
export type { ChartPalette } from './palette';
export { DEFAULT_DISPLAY, DEFAULT_TEXTS, HIGH_LOW_RANGES } from './types';
export type {
  Candle,
  ChartAlert,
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
  FIGURE_SPACE,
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
export { formatSize } from './math/format';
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
export { WeekendsPrimitive, isWeekend, withoutWeekends } from './time/weekends';
export {
  barEnd,
  barStart,
  barsAfter,
  hidesWeekends,
  timeAfter,
} from './time/barTime';
export { toTime } from './time/time';
export { ticksKey, timeTicks } from './time/timeTicks';
export type { TimeTick } from './time/timeTicks';
export {
  BARS_MODES,
  BRUSH_TOLERANCE,
  DRAWING_KINDS,
  FIB_EXTENSION_LEVELS,
  FIB_LEVELS,
  FIXED_COLOR_KINDS,
  FONT_SIZES,
  KIND_SPECS,
  LINE_DASHES,
  LINE_WIDTHS,
  OWN_COLOR_KINDS,
  PATH_MIN_POINTS,
  TEXT_ALIGNS,
  TEXT_POSITIONS,
  defaultStyle,
  dragPoints,
  hasLineText,
  isDrawingKind,
} from './drawings/model';
export type {
  BarsMode,
  ChartDrawing,
  DragHandle,
  DrawingKind,
  DrawingPoint,
  DrawingStyle,
  KindSpec,
  PatternBar,
  TextAlign,
  TextPosition,
} from './drawings/model';
export {
  fractionalTime,
  logicalToTime,
  timeToLogical,
} from './drawings/geometry';
export {
  PATTERN_MIN_BARS,
  copyBars,
  flipPoints,
  isLineMode,
  mirrorPoints,
  moveByBars,
  placeBars,
} from './drawings/barsPattern';
export {
  POSITION_BARS,
  averageRange,
  constrainPoints,
  isPositionKind,
  positionPoints,
  positionStats,
} from './drawings/position';
export { formatDuration, measureStats } from './drawings/measure';
export { snapPrice } from './drawings/magnet';
export type { Tool } from './drawings/drawingTools';
export { applyDash, dashPattern } from './render/dash';
export {
  MARGIN_UNIT_PX,
  OPENING_BAR_SPACING,
  marginForBars,
} from './core/chartOptions';
export { WHEEL_HANDLE_SCALE } from './core/wheelControl';
export { TradeChartCore } from './core/TradeChartCore';
export { DEFAULT_FEATURES } from './core/types';
export type {
  AlertPlusPoint,
  CandlesKind,
  ChartExtensions,
  ChartMarker,
  ChartPriceLine,
  CoreFeatures,
  CrosshairInfo,
  IndicatorsUpdateKind,
  PointerHit,
  PointerKind,
  TradeChartEvents,
  TradeChartOptions,
} from './core/types';
export { candlesKind } from './core/candleUpdates';
export type {
  ChartIndicator,
  IndicatorOutput,
  TailValue,
} from './indicators/types';
export type { CompareEntry } from './compare/types';
export type { FootprintBar, FootprintCell } from './footprint/types';
export { TradeChart } from './react/TradeChart';
export type { TradeChartProps } from './react/TradeChart';
export { ChartLegend, LegendValues } from './react/ChartLegend';
export type {
  ChartLegendProps,
  LegendParts,
  LegendValuesProps,
} from './react/ChartLegend';
export { LegendRow } from './react/LegendRow';
export type { LegendRowProps, LegendRowTexts } from './react/LegendRow';
export { PaneHeader } from './react/PaneHeader';
export type { PaneHeaderProps } from './react/PaneHeader';
export type {
  LegendRowEvents,
  TradeChartLegendOptions,
} from './react/TradeChartLegend';
export { useTradeChart } from './react/useTradeChart';
export {
  LIGHT_ALERT_COLORS,
  UserPriceAlerts,
} from './alerts/plugin/user-price-alerts';
export type {
  UserAlertInfo,
  UserPriceAlertsColors,
  UserPriceAlertsOptions,
} from './alerts/plugin/user-price-alerts';
export { DARK_ALERT_COLORS } from './alerts/plugin/colors';
