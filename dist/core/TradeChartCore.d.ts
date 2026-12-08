import type { Tool } from '../drawings/drawingTools';
import type { ChartDrawing, DrawingKind } from '../drawings/model';
import type { CompareEntry } from '../compare/types';
import type { FootprintBar } from '../footprint/types';
import type { ChartIndicator, IndicatorOutput } from '../indicators/types';
import type { ChartPalette } from '../palette';
import { type Candle, type ChartAlert, type ChartDisplay, type ChartTexts, type ChartType } from '../types';
import { type LabelContext } from './chartOptions';
import { type ChartExtensions, type ChartMarker, type ChartPriceLine, type CoreFeatures, type TradeChartEvents, type TradeChartOptions } from './types';
/**
 * The core candlestick chart on a container element: price, volume, time
 * scale with time zone aware labels, crosshair, wheel zoom and the primitives of the core.
 * Everything else (indicators, drawings, alerts) plugs in through `extensions`.
 */
export declare class TradeChartCore {
    private readonly container;
    private readonly events;
    readonly extensions: ChartExtensions;
    private readonly chart;
    private readonly layer;
    private candles;
    private palette;
    private display;
    private texts;
    private timeZone;
    private timeframeSeconds;
    private precision;
    private chartType;
    private features;
    private readonly core;
    private readonly markers;
    private readonly alerts;
    private readonly drawings;
    private readonly indicators;
    private readonly compare;
    private readonly footprint;
    private priceLines;
    private readonly watermark;
    private wheel;
    private autoScale;
    private latestVisible;
    private readonly pointerHandlers;
    private readonly keyHandlers;
    private readonly wheelHandlers;
    private readonly candleHandlers;
    private readonly crosshairHandlers;
    private readonly seriesHandlers;
    private priceVisible;
    private tool;
    private input;
    private destroyed;
    constructor(container: HTMLElement, options: TradeChartOptions, events?: TradeChartEvents);
    setCandles(next: readonly Candle[]): void;
    setPalette(palette: ChartPalette): void;
    setDisplay(display: Partial<ChartDisplay>): void;
    setTexts(texts: Partial<ChartTexts>): void;
    setTimeZone(timeZone: string): void;
    setTimeframe(seconds: number): void;
    setPrecision(precision: number): void;
    setChartType(type: ChartType): void;
    setFeatures(features: Partial<CoreFeatures>): void;
    setMarkers(markers: readonly ChartMarker[]): void;
    /**
     * Shows or hides the price, as the legend's eye button does: the candles go see-through
     * (they stay on the scale, with the primitives and markers on them), the series of another
     * chart type goes off, and the last price, the high/low lines and the countdown go too.
     */
    setPriceVisible(visible: boolean): void;
    setPriceLines(lines: readonly ChartPriceLine[]): void;
    setAlerts(alerts: readonly ChartAlert[]): void;
    setSelectedAlert(id: string | null): void;
    /** The alert whose line is at `y`; null when alerts are off or `y` is below the main pane. */
    alertIdAt(y: number): string | null;
    /**
     * The live bars of the volume footprint, newest last; drawn while `features.footprint` is on
     * and the chart type is `footprint`.
     */
    setFootprint(bars: readonly FootprintBar[]): void;
    /** The drawings on the main pane; nothing is drawn while `features.drawings` is off. */
    setDrawings(drawings: readonly ChartDrawing[]): void;
    /** The drawing that shows its handles, or null for none. */
    setSelectedDrawing(id: string | null): void;
    /**
     * The drawing at a point of the main pane; null when drawings are off or nothing is there.
     * `x` and `y` are pixels from the top-left corner of `chart.chartElement()`, the frame of
     * pointer hits. `MouseEventParams.point` is in the pixels of the pane it is over, from that
     * pane's top-left corner: the same frame on the main pane while no left price scale shows. A
     * host with client coordinates subtracts `chartElement().getBoundingClientRect()` first.
     */
    drawingAt(x: number, y: number): string | null;
    /** What a click does; changing it drops the points placed so far (`onPendingChange(0)`). */
    setTool(tool: Tool): void;
    /** Ends an open path, as Enter does; with fewer than two points it does nothing. */
    finishPending(): void;
    /** Drops the points placed so far for the drawing in progress. */
    cancelPending(): void;
    /**
     * What Esc on the chart does: removes the measurement, so alert lines take presses again, and
     * drops the pending points (`onPendingChange(0)` when there were any). A host that listens to
     * Esc on the window (pressed in a dialog, a text field or on a hidden tab) calls
     * `clearMeasure()` instead, so a half-placed drawing survives.
     */
    cancelInteraction(): void;
    /**
     * Removes only the measurement, so alert lines take presses again; the pending points stay
     * and `onPendingChange` is not called. For a host's Esc listener on the window.
     */
    clearMeasure(): void;
    /**
     * A one-point line where the pointer is, as Alt+H, V or J do; false when the pointer is not
     * over the main pane (the host may then switch to the tool instead).
     */
    drawAtPointer(kind: Extract<DrawingKind, 'hline' | 'vline' | 'hray'>): boolean;
    /**
     * The host's indicators, hidden ones included (they draw nothing and have no pane); nothing
     * is drawn while `features.indicators` is off. Every change of the bars but a tick or a new
     * bar computes the visible ones again; a tick or a new bar updates their live bar.
     */
    setIndicators(list: readonly ChartIndicator[]): void;
    /** Computes these indicators again now, after data of the host they use changed. */
    refreshIndicators(ids: readonly string[]): void;
    /**
     * The instruments drawn as lines next to the price; a hidden one draws nothing. Their closes
     * sit on the chart's own bars. Nothing is drawn while `features.compare` is off.
     */
    setCompare(entries: readonly CompareEntry[]): void;
    /** The closes of the drawn compared lines on the loaded bars, for an export say. */
    comparedCloses(): {
        key: string;
        points: {
            time: number;
            value: number;
        }[];
    }[];
    /** The visible indicators' outputs on the loaded bars, for an export say. */
    indicatorOutputs(): {
        id: string;
        outputs: IndicatorOutput[];
    }[];
    /** Elements of the indicator panes under the main one, top to bottom. */
    indicatorPaneElements(): HTMLElement[];
    setAutoScale(autoScale: boolean): void;
    /** Scrolls back to the newest bar, keeping the zoom and the right margin. */
    scrollToLatest(): void;
    /**
     * Puts the bar a moment falls in (the newest one at or before it, the oldest when there is
     * none) in the middle of the view, keeping the zoom. A moment past the newest bar scrolls to
     * the newest one.
     */
    goToTime(time: number): void;
    /** Default zoom, newest bars in view and the price scale back on auto, at once. */
    resetView(): void;
    /** Shows the crosshair on the bar open at `time` (another chart's pointer), or hides it. */
    showCrosshairAt(time: number | null): void;
    /**
     * The crosshair's label on the time scale for a bar time, as the chart draws it: weekday,
     * date and (below daily bars) time of day in the chart's time zone; daily and longer bars
     * are labelled in UTC.
     */
    formatCrosshairTime(time: number, context?: LabelContext): string;
    /** The chart as an image, without the crosshair. */
    screenshot(): HTMLCanvasElement;
    /** The loaded bars as table columns: time as the labels show it, prices and volume. */
    exportColumns(): {
        header: string[];
        rows: (string | number)[][];
    };
    /** Takes the chart off the container; a second call does nothing. */
    destroy(): void;
    private detachFeatures;
    private setUp;
    private priceLook;
    private createWatermark;
    private createExtensions;
    /**
     * The extensions, and the alerts, drawings and indicators features on them. They register
     * their pointer handlers here, in this order and before any host handler: a press on an alert
     * line, a press that grabs a drawing and a double-click on a drawing are theirs alone, and an
     * indicator line takes only a double-click neither of them took.
     */
    private createWiring;
    /** The features outside the core, each on or off by `features`; true when indicators changed. */
    private syncFeatures;
    /** Tells the host, after the indicators were drawn again outside a change of the bars. */
    private indicatorsUpdated;
    /**
     * The extensions for one of the core's features: its primitive goes in at its rank, so alerts
     * stay under the drawings whichever was turned on first.
     */
    private rankedExtensions;
    private createAlerts;
    private createDrawings;
    private listen;
    /** An extension holds a press: no panning or zooming until it ends. */
    private lockInput;
    private hit;
    private addPane;
    private priceAt;
    private timeAt;
    /** The right margin in bars of the given width, the current one by default. */
    private marginBars;
    /** Other bars: everything is sent again, and older history keeps the view on the same bars. */
    private replaceData;
    private setClock;
    /**
     * The zone the bars are labelled in: the chart's zone below daily bars, UTC from daily bars
     * up, since a daily bar is a UTC day and the day before would show in zones west of UTC.
     */
    private labelZone;
    /** Whether the host hides the weekend bars on this timeframe. */
    private skipsWeekends;
    private applyPalette;
    /** Everything of the display that is not a color of the theme. */
    private applyDisplay;
    private applyScales;
    /** The high/low lines and the bar countdown, by the display and the features. */
    private applyExtras;
    private applyTexts;
    /** What the crosshair's time label depends on. */
    private labelContext;
    /** New formatter functions make the time scale redraw its labels. */
    private applyLocalization;
    private renderWatermark;
    private syncWheel;
    /** Dragging or zooming the price scale turns auto off without any event, so check after input. */
    private reportAutoScale;
    private reportLatestVisible;
    private readonly onRange;
    private readonly onCrosshairMove;
    /** The time label under a pointer right of the newest bar. */
    private showFutureTime;
    private emitLatest;
}
