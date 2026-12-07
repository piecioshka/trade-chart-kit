import type { ISeriesPrimitive, Time } from 'lightweight-charts';
import { mix, type ChartPalette } from '../palette';
import type {
  ChartExtensions,
  PointerHit,
  TradeChartEvents,
} from '../core/types';
import { dashPattern } from '../render/dash';
import type { ChartAlert, ChartDisplay } from '../types';
import {
  UserPriceAlerts,
  type UserPriceAlertsColors,
  type UserPriceAlertsOptions,
} from './plugin/user-price-alerts';
import { hasModifier } from './plugin/mouse';

/** The part of the plugin the feature drives. */
export type AlertsPlugin = Pick<
  UserPriceAlerts,
  | 'setAlerts'
  | 'setColors'
  | 'setLineStyle'
  | 'setSelected'
  | 'alertIdAt'
  | 'grabbableAt'
  | 'hitsControl'
  | 'setInputEnabled'
> &
  ISeriesPrimitive<Time>;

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
  extensions: Pick<
    ChartExtensions,
    'attachPrimitive' | 'onPointer' | 'timeAt' | 'candles' | 'releaseInput'
  >;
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

export function alertColors(palette: ChartPalette): UserPriceAlertsColors {
  return {
    main: palette.alert,
    hover: palette.alert,
    onMain: '#ffffff',
    labelBackground: palette.alertLabel.background,
    labelText: palette.alertLabel.text,
    removeHover: palette.alertLabel.removeHover,
    divider: palette.alertLabel.divider,
    marker: palette.alertMarker,
    button: palette.crosshairLabel,
    buttonHover: mix(palette.crosshairLabel, 0.15),
  };
}

/** The alerts whose lines are drawn: none when the lines are hidden. */
export function visibleAlerts(
  alerts: readonly ChartAlert[],
  display: Pick<ChartDisplay, 'alertLines'>,
): ChartAlert[] {
  return display.alertLines
    ? alerts.map(({ id, price }) => ({ id, price }))
    : [];
}

/**
 * Price alert lines on the main pane. The pointer handlers are registered when the feature is
 * created, so they run before any handler of the host, and a press or double-click on a line
 * is theirs alone: the chart does not pan and later handlers see neither the press, nor its
 * release, nor the click that follows. With `display.alertInput` off, `inputAllowed()` false,
 * or with a modifier key held, nothing is taken: the lines are only drawn.
 */
export class AlertsFeature {
  private plugin: AlertsPlugin | null = null;
  private detach: (() => void) | null = null;
  private alerts: readonly ChartAlert[] = [];
  private selected: string | null = null;
  /** A press this feature took is held: its `up` and the `click` after it are ours too. */
  private held = false;
  /** The held press was let go of once already, when the input went off. */
  private heldReleased = false;
  /** The `click` that follows a taken press is still to come. */
  private clickPending = false;

  constructor(private readonly options: AlertsFeatureOptions) {
    const { onPointer } = options.extensions;
    onPointer('down', (hit) => {
      // A new press ends whatever a cancelled or unfinished one left behind.
      this.held = this.grabs(hit);
      this.heldReleased = false;
      this.clickPending = false;
      return this.held;
    });
    onPointer('up', () => {
      if (!this.held) return false;
      this.held = false;
      this.clickPending = true;
      return true;
    });
    // The click comes right after the `up`; a move first means none is coming.
    onPointer('move', () => {
      this.clickPending = false;
      return false;
    });
    onPointer('click', () => {
      if (!this.clickPending) return false;
      this.clickPending = false;
      return true;
    });
    onPointer('dblclick', (hit) => {
      if (!this.inputEnabled() || hasModifier(hit.event)) return false;
      const id = this.onLine(hit);
      if (id === null) return false;
      this.options.events().onAlertEdit?.(id);
      return true;
    });
  }

  /** Attaches or detaches the plugin; the same state twice does nothing. */
  sync(enabled: boolean): void {
    if (enabled === (this.plugin !== null)) return;
    if (!enabled) {
      this.detach?.();
      this.detach = null;
      this.plugin = null;
      return;
    }
    const plugin = (this.options.createPlugin ?? defaultPlugin)(
      this.pluginOptions(),
    );
    this.plugin = plugin;
    this.detach = this.options.extensions.attachPrimitive(plugin);
    this.refresh();
    plugin.setSelected(this.selected);
  }

  setAlerts(alerts: readonly ChartAlert[]): void {
    this.alerts = alerts;
    this.refresh();
  }

  setSelected(id: string | null): void {
    this.selected = id;
    this.plugin?.setSelected(id);
  }

  /** Colors, line style and lines again, after the palette or the display changed. */
  refresh(): void {
    const plugin = this.plugin;
    if (!plugin) return;
    const { palette, display } = this.options.state();
    const enabled = this.inputEnabled();
    plugin.setInputEnabled(enabled);
    // A press held when the input goes off: the plugin has ended its drag, the chart pans again.
    if (!enabled && this.held && !this.heldReleased) {
      this.heldReleased = true;
      this.options.extensions.releaseInput();
    }
    plugin.setColors(alertColors(palette));
    plugin.setLineStyle(
      display.alertLineWidth,
      dashPattern(display.alertLineDash, display.alertLineWidth),
    );
    plugin.setAlerts(visibleAlerts(this.alerts, display));
  }

  /**
   * The alert whose line is at y on the main pane, or null: also while the feature is off, and
   * at or below the pane's bottom edge (the separator to the next pane, the time scale).
   */
  alertIdAt(y: number): string | null {
    if (!this.plugin || y < 0 || y >= this.options.state().paneHeight)
      return null;
    return this.plugin.alertIdAt(y);
  }

  private onLine({ x, y }: PointerHit): string | null {
    return this.inPlot(x) ? this.alertIdAt(y) : null;
  }

  /**
   * A left press on a line in the plot, which the plugin takes for a drag, or on one of its
   * controls (the "+", the remove button), which it handles on its own click.
   */
  private grabs({ x, y, event }: PointerHit): boolean {
    if (!this.inputEnabled() || hasModifier(event)) return false;
    if (event.button !== 0 || !this.inPlot(x) || !this.plugin) return false;
    if (this.plugin.hitsControl(x, y)) return true;
    return this.alertIdAt(y) !== null && this.plugin.grabbableAt(y) !== null;
  }

  private inputEnabled(): boolean {
    const allowed = this.options.inputAllowed?.() ?? true;
    return this.options.state().display.alertInput && allowed;
  }

  private inPlot(x: number): boolean {
    return x >= 0 && x <= this.options.state().paneWidth;
  }

  private pluginOptions(): UserPriceAlertsOptions {
    return {
      onAdd: (price, { x, y }) => {
        const time =
          this.options.extensions.timeAt(x) ??
          this.options.extensions.candles().at(-1)?.time ??
          0;
        this.options.events().onAlertPlus?.({ time, price, x, y });
      },
      onRemove: (id) => this.options.events().onAlertRemove?.(id),
      onMove: (id, price) => this.options.events().onAlertMove?.(id, price),
      onSelect: (id) => this.options.events().onAlertSelect?.(id),
      labelText: (alert) => {
        const label = this.options.events().alertLabel;
        return label
          ? label(alert)
          : `Alert ${alert.price.toFixed(this.options.state().precision)}`;
      },
    };
  }
}

const defaultPlugin = (options: UserPriceAlertsOptions): AlertsPlugin =>
  new UserPriceAlerts(options);
