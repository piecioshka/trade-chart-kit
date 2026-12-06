import './styles.css';

export const VERSION: string = __KIT_VERSION__;

export { CHART_PALETTES, colorWithOpacity, mix } from './palette';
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
