import type { ISeriesPrimitive, Time } from 'lightweight-charts';
import { type ChartPalette } from '../palette';
import type { ChartExtensions, TradeChartEvents } from '../core/types';
import type { ChartAlert, ChartDisplay } from '../types';
import { UserPriceAlerts, type UserPriceAlertsColors, type UserPriceAlertsOptions } from './plugin/user-price-alerts';
/** The part of the plugin the feature drives. */
export type AlertsPlugin = Pick<UserPriceAlerts, 'setAlerts' | 'setColors' | 'setLineStyle' | 'setSelected' | 'alertIdAt' | 'grabbableAt' | 'hitsControl' | 'setInputEnabled'> & ISeriesPrimitive<Time>;
/** What the feature reads from the core at the moment it needs it. */
export interface AlertsState {
    palette: ChartPalette;
    display: ChartDisplay;
    precision: number;
    /** Height of the main pane in pixels. */
    paneHeight: number;
    /** Width of the plot area in pixels, without the price scale. */
    paneWidth: number;
}
export interface AlertsFeatureOptions {
    extensions: Pick<ChartExtensions, 'attachPrimitive' | 'onPointer' | 'timeAt' | 'candles' | 'releaseInput'>;
    events(): TradeChartEvents;
    state(): AlertsState;
    /**
     * Whether the lines may take presses besides `display.alertInput` (both must allow); the
     * drawings say no while a drawing tool or a following measurement owns the clicks.
     */
    inputAllowed?(): boolean;
    /** Builds the plugin; replaceable in tests. */
    createPlugin?(options: UserPriceAlertsOptions): AlertsPlugin;
}
export declare function alertColors(palette: ChartPalette): UserPriceAlertsColors;
/** The alerts whose lines are drawn: none when the lines are hidden. */
export declare function visibleAlerts(alerts: readonly ChartAlert[], display: Pick<ChartDisplay, 'alertLines'>): ChartAlert[];
/**
 * Price alert lines on the main pane. The pointer handlers are registered when the feature is
 * created, so they run before any handler of the host, and a press or double-click on a line
 * is theirs alone: the chart does not pan and later handlers see neither the press, nor its
 * release, nor the click that follows. With `display.alertInput` off, `inputAllowed()` false,
 * or with a modifier key held, nothing is taken: the lines are only drawn.
 */
export declare class AlertsFeature {
    private readonly options;
    private plugin;
    private detach;
    private alerts;
    private selected;
    /** A press this feature took is held: its `up` and the `click` after it are ours too. */
    private held;
    /** The held press was let go of once already, when the input went off. */
    private heldReleased;
    /** The `click` that follows a taken press is still to come. */
    private clickPending;
    constructor(options: AlertsFeatureOptions);
    /** Attaches or detaches the plugin; the same state twice does nothing. */
    sync(enabled: boolean): void;
    setAlerts(alerts: readonly ChartAlert[]): void;
    setSelected(id: string | null): void;
    /** Colors, line style and lines again, after the palette or the display changed. */
    refresh(): void;
    /**
     * The alert whose line is at y on the main pane, or null: also while the feature is off, and
     * at or below the pane's bottom edge (the separator to the next pane, the time scale).
     */
    alertIdAt(y: number): string | null;
    private onLine;
    /**
     * A left press on a line in the plot, which the plugin takes for a drag, or on one of its
     * controls (the "+", the remove button), which it handles on its own click.
     */
    private grabs;
    private inputEnabled;
    private inPlot;
    private pluginOptions;
}
