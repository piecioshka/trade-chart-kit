import type { ISeriesApi, ISeriesPrimitive, SeriesType, Time } from 'lightweight-charts';
/** Handlers in registration order; each `add` returns the function that removes it. */
export declare class HandlerList<Args extends unknown[], Result = void> {
    private items;
    add(handler: (...args: Args) => Result): () => void;
    /** Calls every handler. */
    emit(...args: Args): void;
    /** Calls the handlers until one returns `true`, which means it handled the event. */
    handled(...args: Args): boolean;
    count(): number;
    clear(): void;
}
/**
 * Primitives of extensions on the price series. The series is rebuilt when the chart type
 * changes, so they move from the old one to the new one.
 */
export declare class PrimitiveRegistry {
    private readonly primitives;
    private series;
    attach(primitive: ISeriesPrimitive<Time>): () => void;
    /** Moves every primitive to `series`; call it before the old series leaves the chart. */
    moveTo(series: ISeriesApi<SeriesType>): void;
    /** Detaches everything; `chart.remove()` does not call `detached()` on its own. */
    detachAll(): void;
}
