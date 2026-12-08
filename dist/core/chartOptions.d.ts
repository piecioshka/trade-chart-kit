import { PriceScaleMode, type ChartOptions, type DeepPartial } from 'lightweight-charts';
import type { ChartPalette } from '../palette';
import type { ChartDisplay, ScaleMode } from '../types';
export declare const SCALE_MODES: Record<ScaleMode, PriceScaleMode>;
/** Pixels per bar of the default view: some 600 bars on a usual screen. */
export declare const OPENING_BAR_SPACING = 1.5;
/** Pixels per bar of the right margin, which stays as wide at every zoom. */
export declare const MARGIN_UNIT_PX = 6;
export declare const BAR_SPACING = 1.5;
export declare const MARGIN_BAR = 6;
/** The `display.marginRight` that leaves `bars` blank candles at `barSpacing`; the inverse of the core's `marginRight * MARGIN_UNIT_PX / barSpacing`. */
export declare function marginForBars(bars: number, barSpacing: number): number;
/** Stretch of the price pane against 1 of each pane under it. */
export declare const MAIN_PANE_STRETCH = 3;
/** The chart options a display sets; colors come with the palette. */
export declare function displayOptions(display: ChartDisplay): DeepPartial<ChartOptions>;
export declare function paletteOptions(palette: ChartPalette): DeepPartial<ChartOptions>;
export interface LabelContext {
    weekdays: readonly string[];
    timeZone: string;
    timeframeSeconds: number;
}
/**
 * The crosshair's label on the time scale: `Sun 2026-12-06 13:30` in the chart's time zone,
 * without the time of day on daily and longer charts.
 */
export declare function crosshairLabel(seconds: number, context: LabelContext): string;
