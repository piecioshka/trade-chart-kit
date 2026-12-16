import type { ISeriesPrimitive, IPrimitivePaneView, PrimitiveHoveredItem, SeriesAttachedParameter, Time } from 'lightweight-charts';
import type { AlertColors, IRendererData } from './irenderer-data';
import { type MousePosition } from './mouse';
export interface UserAlertInfo {
    id: string;
    price: number;
}
export interface UserPriceAlertsOptions {
    /**
     * The "+" next to the crosshair label was clicked at this price; Changed:
     * also where, in pane coordinates, so the page can offer what to add.
     */
    onAdd: (price: number, position: {
        x: number;
        y: number;
    }) => void;
    /** The remove button of an alert's hover label was clicked. */
    onRemove: (id: string) => void;
    /** An alert line was dragged to this price. */
    onMove: (id: string, price: number) => void;
    /** Text of the hover label, e.g. "Brent crossing 72.50". */
    labelText: (alert: UserAlertInfo) => string;
    /** Changed: added; a click on an alert line selects it, anywhere else clears it. */
    onSelect: (id: string | null) => void;
}
/** Changed: colors of the original light look, overridable per theme. */
export interface UserPriceAlertsColors extends AlertColors {
    /** Lines, icons and the crosshair label (originally #131722). */
    main: string;
    /** The "+" button under the pointer (originally #50535E). */
    hover: string;
}
export declare const LIGHT_ALERT_COLORS: UserPriceAlertsColors;
export declare class UserPriceAlerts implements ISeriesPrimitive<Time> {
    private _chart;
    private _series;
    private _mouseHandlers;
    private _paneViews;
    private _pricePaneViews;
    private _lastMouseUpdate;
    private _currentCursor;
    private _alerts;
    private readonly _options;
    private _colors;
    private _requestUpdate;
    private _drag;
    private _suppressClick;
    private _inputEnabled;
    private _pressOwned;
    constructor(options: UserPriceAlertsOptions);
    /** Changed: replaces addAlert/removeAlert of the original state class. */
    setAlerts(alerts: readonly UserAlertInfo[]): void;
    /** Changed: added, the original colors fit a light background only. */
    setColors(colors: UserPriceAlertsColors): void;
    private _lineWidth;
    private _dash;
    /** Changed: added; thickness and dash pattern of the alert lines. */
    setLineStyle(lineWidth: number, dash: number[]): void;
    /**
     * Changed: added; with input off the lines are only drawn: no drag, no selection, no "+",
     * no remove button, and every press and click is left to the page. Turning it off ends a
     * drag in progress without moving the line.
     */
    setInputEnabled(enabled: boolean): void;
    private _linesVisible;
    /**
     * Changed: added; with the lines hidden only the markers on the price scale are drawn, and
     * there is no line to press or hover. The "+" stays.
     */
    setLinesVisible(visible: boolean): void;
    alerts(): UserAlertInfo[];
    attached({ chart, series, requestUpdate }: SeriesAttachedParameter<Time>): void;
    /**
     * Changed: a press on an alert line starts dragging it; not with input off or with a
     * modifier key.
     */
    private _startDrag;
    /** Changed: releasing a dragged line reports its new price. */
    private _endDrag;
    /** Changed: added; gives the pointer and the chart's scrolling back after a drag. */
    private _releaseDrag;
    /** Changed: added; marks one alert line as selected. */
    setSelected(id: string | null): void;
    private _selectedId;
    /**
     * Changed: added; the alert a press at y would grab, none while the pointer
     * is on the hover label's remove button.
     */
    grabbableAt(y: number): string | null;
    /**
     * Changed: added; whether a press at this point (chart element pixels) lands on one of the
     * plugin's own controls: the "+" by the price scale or the remove button of the hover label.
     */
    hitsControl(x: number, y: number): boolean;
    /** Changed: added; the remove button of the shown hover label, at the point itself. */
    private _onRemoveButton;
    /** Changed: the alert whose line is within reach of a y coordinate. */
    alertIdAt(y: number): string | null;
    /**
     * Changed: added; whether y lies in the plot area of the main pane (pane 0): below its top,
     * above the separator to the next pane and above the time scale. The upstream example maps
     * any y to a price, so an alert off the main pane's range could be hit from another pane.
     */
    private _inMainPane;
    /**
     * Changed: added; whether the pointer at y is in the main pane and, with a pane below it, not
     * on the resize handle of the separator, which reaches into the main pane: a press there is
     * the separator's.
     */
    private _pointerInMainPane;
    /** Changed: added; y moved into the main pane, for a dragged line. */
    private _clampToMainPane;
    private _alertIdAt;
    detached(): void;
    paneViews(): readonly IPrimitivePaneView[];
    priceAxisPaneViews(): readonly IPrimitivePaneView[];
    updateAllViews(): void;
    hitTest(): PrimitiveHoveredItem | null;
    _isHovering(mousePosition: MousePosition | null): boolean;
    _isHoveringRemoveButton(mousePosition: MousePosition | null, timescaleWidth: number, alertY: number, textLength: number): boolean;
    private _hoveringID;
    private _labelID;
    /**
     * We are calculating this here instead of within a view
     * because the data is identical for both Renderers so lets
     * rather calculate it once here.
     */
    _calculateRendererData(alertsInfo: UserAlertInfo[], mousePosition: MousePosition | null): IRendererData | null;
}
