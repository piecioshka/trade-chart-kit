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
 * Where the core's own features sit among the primitives on the price series, bottom first.
 * Price alerts come first, the drawings over them, the footprint over both (its bars cover
 * what lies in them, as the host's unranked footprint did). A host's primitives have no rank
 * and stay above all of them.
 */
export declare const PRIMITIVE_RANK: {
    readonly priceAlerts: 1;
    readonly drawings: 2;
    readonly footprint: 3;
};
/**
 * Primitives of extensions on the price series, in rank order (a later one draws over an
 * earlier one): attaching one below primitives already there detaches and reattaches those, so
 * the order does not depend on the order of the calls. The series is rebuilt when the chart
 * type changes, so they move from the old one to the new one.
 */
export declare class PrimitiveRegistry {
    private items;
    private series;
    /**
     * Attaches a primitive, without a rank above every ranked one; one already attached stays as
     * it is, and the remover still works.
     */
    attach(primitive: ISeriesPrimitive<Time>, rank?: number): () => void;
    /** Moves every primitive to `series`; call it before the old series leaves the chart. */
    moveTo(series: PrimitiveHost): void;
    /** Detaches everything; `chart.remove()` does not call `detached()` on its own. */
    detachAll(): void;
    private has;
    /** Puts the item after every one of its rank or lower; the ones above it go on again. */
    private insert;
}
/** A function that runs only the first time it is called. */
export declare function once(action: () => void): () => void;
