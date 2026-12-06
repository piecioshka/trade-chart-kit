import type { ISeriesPrimitive, Time } from 'lightweight-charts';
/**
 * Handlers in registration order; each `add` returns the function that removes it. The same
 * function added twice is two entries, and each remover takes out only its own.
 */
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
/** The part of a series primitives attach to. */
export interface PrimitiveHost {
    attachPrimitive(primitive: ISeriesPrimitive<Time>): void;
    detachPrimitive(primitive: ISeriesPrimitive<Time>): void;
}
/**
 * Primitives of extensions on the price series. The series is rebuilt when the chart type
 * changes, so they move from the old one to the new one.
 */
export declare class PrimitiveRegistry {
    private readonly primitives;
    private series;
    /** Attaches a primitive; one already attached stays as it is, and the remover still works. */
    attach(primitive: ISeriesPrimitive<Time>): () => void;
    /** Moves every primitive to `series`; call it before the old series leaves the chart. */
    moveTo(series: PrimitiveHost): void;
    /** Detaches everything; `chart.remove()` does not call `detached()` on its own. */
    detachAll(): void;
}
/** A function that runs only the first time it is called. */
export declare function once(action: () => void): () => void;
