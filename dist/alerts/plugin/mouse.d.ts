import type { IChartApi, ISeriesApi, SeriesType } from 'lightweight-charts';
type Callback<T> = (param1: T) => void;
interface ISubscription<T = void> {
    subscribe(callback: Callback<T>, linkedObject?: unknown, singleshot?: boolean): void;
    unsubscribe(callback: Callback<T>): void;
    unsubscribeAll(linkedObject: unknown): void;
}
export interface MousePosition {
    x: number;
    y: number;
    xPositionRelativeToPriceScale: number;
    overPriceScale: boolean;
    overTimeScale: boolean;
}
/** Changed: added for dragging an alert line. */
export interface PointerPress {
    position: MousePosition;
    event: PointerEvent;
}
/**
 * Changed: added; a press or click with Shift, Alt, Ctrl or Meta belongs to the host's own
 * gestures (a measurement, a drawing point), never to the alerts.
 */
export declare function hasModifier(event: MouseEvent): boolean;
type UnSubscriber = () => void;
/**
 * We are using our own mouse listeners on the container because
 * we need to know the mouse position when over the price scale
 * (in addition to the chart pane)
 */
export declare class MouseHandlers {
    _chart: IChartApi | undefined;
    _series: ISeriesApi<SeriesType> | undefined;
    _unSubscribers: UnSubscriber[];
    private _clicked;
    private _mouseMoved;
    private _pressed;
    private _pointerMoved;
    private _released;
    attached(chart: IChartApi, series: ISeriesApi<SeriesType>): void;
    /** Changed: added. */
    private _addPointerListener;
    /** Changed: added. */
    pressed(): ISubscription<PointerPress>;
    /** Changed: added. */
    pointerMoved(): ISubscription<MousePosition>;
    /** Changed: added. */
    released(): ISubscription<PointerPress>;
    detached(): void;
    clicked(): ISubscription<MousePosition | null>;
    mouseMoved(): ISubscription<MousePosition | null>;
    _addMouseEventListener(target: HTMLDivElement, eventType: 'mouseleave' | 'mousemove' | 'click', handler: (event: MouseEvent) => void): void;
    _mouseLeave(): void;
    _mouseMove(event: MouseEvent): void;
    _mouseClick(event: MouseEvent): void;
    _determineMousePosition(event: MouseEvent): MousePosition | null;
}
export {};
