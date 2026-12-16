import type {
  ChartDisplay,
  ChartMarker,
  ChartPriceLine,
  CoreFeatures,
  HighLowRange,
  LineDash,
  ScaleMode,
} from '../src/index';
import { STEP } from './data';

type KeysOf<T, V> = {
  [K in keyof T]-?: T[K] extends V ? K : never;
}[keyof T];

export type DisplayToggle = KeysOf<ChartDisplay, boolean>;
export type DisplayNumber = KeysOf<ChartDisplay, number>;
export type DisplayDash = KeysOf<ChartDisplay, LineDash>;
/** The nullable fields: colors that follow the theme when `null`. */
export type DisplayColor = {
  [K in keyof ChartDisplay]-?: null extends ChartDisplay[K] ? K : never;
}[keyof ChartDisplay];
export type FeatureToggle = KeysOf<CoreFeatures, boolean>;

/*
 * Every record below is typed over all keys of its kind, so a new field of `ChartDisplay` or
 * `CoreFeatures` fails the type check until it has a control here.
 */

export const FEATURE_TOGGLES: Record<FeatureToggle, string> = {
  volume: 'Volume',
  wheelZoom: 'Wheel zoom',
  highLow: 'High and low lines',
  barCountdown: 'Bar countdown',
  roundPrices: 'Round prices',
  priceAlerts: 'Price alerts',
  drawings: 'Drawings',
  indicators: 'Indicators',
  compare: 'Compare',
  footprint: 'Footprint',
};

export const DISPLAY_TOGGLES: Record<DisplayToggle, string> = {
  crosshair: 'Crosshair',
  crosshairMagnet: 'Crosshair magnet',
  gridHorizontal: 'Horizontal grid',
  gridVertical: 'Vertical grid',
  sessionBreaks: 'Session breaks',
  weekends: 'Shaded weekends',
  offSessionBars: 'Off-session bars',
  watermark: 'Watermark',
  borders: 'Candle borders',
  wicks: 'Candle wicks',
  hollow: 'Hollow bodies',
  lastPriceLine: 'Last price line',
  lastPriceLabel: 'Last price label',
  barCountdown: 'Countdown label',
  highLow: 'High and low',
  lineChartGradient: 'Line chart gradient',
  alertLines: 'Alert lines',
  alertInput: 'Alert input',
  drawingMagnet: 'Drawing magnet',
};

interface NumberRange {
  label: string;
  min: number;
  max: number;
}

export const DISPLAY_NUMBERS: Record<DisplayNumber, NumberRange> = {
  fontSize: { label: 'Font size', min: 8, max: 24 },
  crosshairWidth: { label: 'Crosshair width', min: 1, max: 4 },
  highLowWidth: { label: 'High and low width', min: 1, max: 4 },
  sessionBreakWidth: { label: 'Session break width', min: 1, max: 4 },
  lastPriceLineWidth: { label: 'Last price line width', min: 1, max: 4 },
  lineChartWidth: { label: 'Line chart width', min: 1, max: 4 },
  alertLineWidth: { label: 'Alert line width', min: 1, max: 4 },
  volumeHeight: { label: 'Volume height (%)', min: 0, max: 60 },
  weekendOpacity: { label: 'Weekend opacity (%)', min: 0, max: 100 },
  marginTop: { label: 'Margin top (%)', min: 0, max: 40 },
  marginBottom: { label: 'Margin bottom (%)', min: 0, max: 60 },
  marginRight: { label: 'Margin right (bars)', min: 0, max: 50 },
};

export const DISPLAY_DASHES: Record<DisplayDash, string> = {
  crosshairDash: 'Crosshair dash',
  gridDash: 'Grid dash',
  highLowDash: 'High and low dash',
  sessionBreakDash: 'Session break dash',
  lastPriceLineDash: 'Last price line dash',
  lineChartDash: 'Line chart dash',
  alertLineDash: 'Alert line dash',
};

export const DISPLAY_COLORS: Record<DisplayColor, string> = {
  upColor: 'Up color',
  downColor: 'Down color',
  highLowColor: 'High and low color',
};

/** A starting value for each color once it stops following the theme. */
export const COLOR_FALLBACKS: Record<DisplayColor, string> = {
  upColor: '#26a69a',
  downColor: '#ef5350',
  highLowColor: '#f59e0b',
};

export const LINE_DASHES: readonly LineDash[] = ['solid', 'dashed', 'dotted'];
export const SCALE_MODES: readonly ScaleMode[] = ['normal', 'log', 'percent'];
export const HIGH_LOW_RANGE_OPTIONS: readonly HighLowRange[] = [
  'visible',
  'all',
];

export const TIME_ZONES = [
  'UTC',
  'Europe/Warsaw',
  'Europe/London',
  'America/New_York',
  'Asia/Tokyo',
  'Australia/Sydney',
];

export const TIMEFRAMES: readonly number[] = [
  60,
  STEP,
  900,
  3600,
  14_400,
  86_400,
];

const TIMEFRAME_NAMES: Record<number, string> = {
  60: '1 minute',
  300: '5 minutes',
  900: '15 minutes',
  3600: '1 hour',
  14400: '4 hours',
  86400: '1 day',
};

export const timeframeName = (seconds: number): string =>
  TIMEFRAME_NAMES[seconds] ?? `${seconds} s`;

/** Object keys with their own type, through a type guard instead of an assertion. */
export function keysOf<K extends string>(record: Record<K, unknown>): K[] {
  return Object.keys(record).filter((key): key is K => key in record);
}

/** Two fixed lines around a price. */
export const demoPriceLines = (price: number): readonly ChartPriceLine[] => [
  {
    id: 'target',
    price: price + 2,
    color: '#16a34a',
    title: 'Target',
    dash: 'solid',
  },
  {
    id: 'stop',
    price: price - 2,
    color: '#dc2626',
    title: 'Stop',
    dash: 'dashed',
  },
];

/** A buy and a sell marker on bars counted from the newest one. */
export function demoMarkers(times: readonly number[]): ChartMarker[] {
  const buy = times.at(-90);
  const sell = times.at(-30);
  const markers: ChartMarker[] = [];
  if (buy !== undefined)
    markers.push({
      time: buy,
      position: 'belowBar',
      shape: 'arrowUp',
      color: '#16a34a',
      text: 'Buy',
    });
  if (sell !== undefined)
    markers.push({
      time: sell,
      position: 'aboveBar',
      shape: 'arrowDown',
      color: '#dc2626',
      text: 'Sell',
    });
  return markers;
}
