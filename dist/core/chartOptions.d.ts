import { PriceScaleMode, type ChartOptions, type DeepPartial } from 'lightweight-charts';
import type { ChartPalette } from '../palette';
import type { ChartDisplay, ScaleMode } from '../types';
export declare const SCALE_MODES: Record<ScaleMode, PriceScaleMode>;
/** Pixels per bar of the default view: some 600 bars on a usual screen. */
export declare const BAR_SPACING = 1.5;
/** Pixels per bar of the right margin, which stays as wide at every zoom. */
export declare const MARGIN_BAR = 6;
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
