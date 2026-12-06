import type { ISeriesPrimitive, Time } from 'lightweight-charts';

/**
 * Handlers in registration order; each `add` returns the function that removes it. The same
 * function added twice is two entries, and each remover takes out only its own.
 */
export class HandlerList<Args extends unknown[], Result = void> {
  private items: { handler: (...args: Args) => Result }[] = [];

  add(handler: (...args: Args) => Result): () => void {
    const entry = { handler };
    this.items = [...this.items, entry];
    return () => {
      this.items = this.items.filter((item) => item !== entry);
    };
  }

  /** Calls every handler. */
  emit(...args: Args): void {
    this.items.forEach(({ handler }) => handler(...args));
  }

  /** Calls the handlers until one returns `true`, which means it handled the event. */
  handled(...args: Args): boolean {
    return this.items.some(({ handler }) => handler(...args) === true);
  }

  count(): number {
    return this.items.length;
  }

  clear(): void {
    this.items = [];
  }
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
export class PrimitiveRegistry {
  private readonly primitives = new Set<ISeriesPrimitive<Time>>();
  private series: PrimitiveHost | null = null;

  /** Attaches a primitive; one already attached stays as it is, and the remover still works. */
  attach(primitive: ISeriesPrimitive<Time>): () => void {
    if (!this.primitives.has(primitive)) {
      this.primitives.add(primitive);
      this.series?.attachPrimitive(primitive);
    }
    return () => {
      if (!this.primitives.delete(primitive)) return;
      this.series?.detachPrimitive(primitive);
    };
  }

  /** Moves every primitive to `series`; call it before the old series leaves the chart. */
  moveTo(series: PrimitiveHost): void {
    if (series === this.series) return;
    const previous = this.series;
    this.primitives.forEach((primitive) => {
      previous?.detachPrimitive(primitive);
      series.attachPrimitive(primitive);
    });
    this.series = series;
  }

  /** Detaches everything; `chart.remove()` does not call `detached()` on its own. */
  detachAll(): void {
    this.primitives.forEach((primitive) =>
      this.series?.detachPrimitive(primitive),
    );
    this.primitives.clear();
    this.series = null;
  }
}

/** A function that runs only the first time it is called. */
export function once(action: () => void): () => void {
  let done = false;
  return () => {
    if (done) return;
    done = true;
    action();
  };
}
