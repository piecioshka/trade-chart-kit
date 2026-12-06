type Listener = (from: number, time: number | null) => void;

/** Passes the pointer time of one chart to the others, outside React renders. */
export interface CrosshairBus {
  publish(from: number, time: number | null): void;
  subscribe(listener: Listener): () => void;
}

export function createCrosshairBus(): CrosshairBus {
  const listeners = new Set<Listener>();
  return {
    publish: (from, time) =>
      listeners.forEach((listener) => listener(from, time)),
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
