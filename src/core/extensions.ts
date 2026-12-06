import type {
  ISeriesApi,
  ISeriesPrimitive,
  SeriesType,
  Time,
} from 'lightweight-charts';

/** Handlers in registration order; each `add` returns the function that removes it. */
export class HandlerList<Args extends unknown[], Result = void> {
  private items: ((...args: Args) => Result)[] = [];

  add(handler: (...args: Args) => Result): () => void {
    this.items = [...this.items, handler];
    return () => {
      this.items = this.items.filter((item) => item !== handler);
    };
  }

  /** Calls every handler. */
  emit(...args: Args): void {
    this.items.forEach((handler) => handler(...args));
  }

  /** Calls the handlers until one returns `true`, which means it handled the event. */
  handled(...args: Args): boolean {
    return this.items.some((handler) => handler(...args) === true);
  }

  count(): number {
    return this.items.length;
  }

  clear(): void {
    this.items = [];
  }
}

/**
 * Primitives of extensions on the price series. The series is rebuilt when the chart type
 * changes, so they move from the old one to the new one.
 */
export class PrimitiveRegistry {
  private readonly primitives = new Set<ISeriesPrimitive<Time>>();
  private series: ISeriesApi<SeriesType> | null = null;

  attach(primitive: ISeriesPrimitive<Time>): () => void {
    this.primitives.add(primitive);
    this.series?.attachPrimitive(primitive);
    return () => {
      if (!this.primitives.delete(primitive)) return;
      this.series?.detachPrimitive(primitive);
    };
  }

  /** Moves every primitive to `series`; call it before the old series leaves the chart. */
  moveTo(series: ISeriesApi<SeriesType>): void {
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
