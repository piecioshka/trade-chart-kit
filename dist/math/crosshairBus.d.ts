type Listener = (from: number, time: number | null) => void;
/** Passes the pointer time of one chart to the others, outside React renders. */
export interface CrosshairBus {
    publish(from: number, time: number | null): void;
    subscribe(listener: Listener): () => void;
}
export declare function createCrosshairBus(): CrosshairBus;
export {};
