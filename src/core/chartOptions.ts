import {
  CrosshairMode,
  PriceScaleMode,
  type ChartOptions,
  type DeepPartial,
} from 'lightweight-charts';
import type { ChartPalette } from '../palette';
import { toLineWidth } from '../math/chartControllerMath';
import { formatDate, formatDateTime, localSeconds } from '../time/timeZone';
import type { ChartDisplay, ScaleMode } from '../types';
import { LINE_STYLES } from './priceSeries';

const DAY = 86_400;

export const SCALE_MODES: Record<ScaleMode, PriceScaleMode> = {
  normal: PriceScaleMode.Normal,
  log: PriceScaleMode.Logarithmic,
  percent: PriceScaleMode.Percentage,
};

/** Pixels per bar of the default view: some 600 bars on a usual screen. */
export const OPENING_BAR_SPACING = 1.5;
/** Pixels per bar of the right margin, which stays as wide at every zoom. */
export const MARGIN_UNIT_PX = 6;
export const BAR_SPACING = OPENING_BAR_SPACING;
export const MARGIN_BAR = MARGIN_UNIT_PX;

/** The `display.marginRight` that leaves `bars` blank candles at `barSpacing`; the inverse of the core's `marginRight * MARGIN_UNIT_PX / barSpacing`. */
export function marginForBars(bars: number, barSpacing: number): number {
  return (bars * barSpacing) / MARGIN_UNIT_PX;
}

/** Stretch of the price pane against 1 of each pane under it. */
export const MAIN_PANE_STRETCH = 3;

/** The chart options a display sets; colors come with the palette. */
export function displayOptions(
  display: ChartDisplay,
): DeepPartial<ChartOptions> {
  const line = {
    width: toLineWidth(display.crosshairWidth),
    style: LINE_STYLES[display.crosshairDash],
    // Turned off, the lines and their labels go, but the pointer still feeds the legend.
    visible: display.crosshair,
    labelVisible: display.crosshair,
  };
  return {
    layout: { fontSize: display.fontSize },
    grid: {
      // `TimeLabels` draws them, at its own labels.
      vertLines: { visible: false },
      horzLines: {
        visible: display.gridHorizontal,
        style: LINE_STYLES[display.gridDash],
      },
    },
    crosshair: {
      mode: display.crosshairMagnet
        ? CrosshairMode.Magnet
        : CrosshairMode.Normal,
      vertLine: line,
      horzLine: line,
    },
  };
}

export function paletteOptions(
  palette: ChartPalette,
): DeepPartial<ChartOptions> {
  const line = {
    color: palette.crosshair,
    labelBackgroundColor: palette.crosshairLabel,
  };
  return {
    layout: {
      background: { color: palette.background },
      textColor: palette.text,
      panes: { separatorColor: palette.border },
    },
    grid: { horzLines: { color: palette.grid } },
    crosshair: { vertLine: line, horzLine: line },
    rightPriceScale: { borderColor: palette.border },
    timeScale: { borderColor: palette.border },
  };
}

export interface LabelContext {
  weekdays: readonly string[];
  timeZone: string;
  timeframeSeconds: number;
}

/** Day of the week (0 is Sunday) of a moment in a time zone. */
const weekdayOf = (seconds: number, timeZone: string): number =>
  new Date(localSeconds(seconds, timeZone) * 1000).getUTCDay();

/**
 * The crosshair's label on the time scale: `Sun 2026-12-06 13:30` in the chart's time zone,
 * without the time of day on daily and longer charts.
 */
export function crosshairLabel(seconds: number, context: LabelContext): string {
  const { weekdays, timeZone, timeframeSeconds } = context;
  const weekday = weekdays[weekdayOf(seconds, timeZone)] ?? '';
  const format = timeframeSeconds < DAY ? formatDateTime : formatDate;
  return `${weekday} ${format(seconds, timeZone)}`.trim();
}
