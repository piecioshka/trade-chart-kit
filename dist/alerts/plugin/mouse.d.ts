import type { IChartApi, ISeriesApi, SeriesType } from 'lightweight-charts';
import { type ISubscription } from '@tradingview/lwc-toolkit/delegate';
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
