import type { HandlerList } from './extensions';
import type { PointerHit, PointerKind } from './types';
type Veto<Event> = HandlerList<[Event], boolean | void>;
export interface DomEventsOptions {
    container: HTMLElement;
    pointer: Record<PointerKind, Veto<PointerHit>>;
    key: Veto<KeyboardEvent>;
    wheel: Veto<WheelEvent>;
    /** The pointer event in container pixels, with the time and price under it. */
    hit(event: MouseEvent): PointerHit;
    /** The core's own wheel handling, unless an extension handled the event. */
    coreWheel(event: WheelEvent): void;
    /** An extension took a press: the chart must not pan or zoom until it ends. */
    lockInput(locked: boolean): void;
    pointerLeft(): void;
    /**
     * The price scale may have changed: a press ended (a drag takes it off auto) or a double-click
     * landed (the library resets it). Called again one frame after a press, because the library
     * reacts to the `mouseup` and `touchend` that follow the `pointerup`.
     */
    scaleInput(): void;
}
/**
 * Listens to the DOM for the core. Every listener first runs the extensions' handlers in
 * registration order; one that returns `true` handled the event, and the core skips its default.
 * Returns `stop`, which stops listening, and `release`, which ends a held press early.
 */
export declare function listenDom(options: DomEventsOptions): {
    stop(): void;
    release(): void;
};
export {};
