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
 * Where the core's own features sit among the primitives on the price series, bottom first.
 * Price alerts come first, the drawings over them, the footprint over both (its bars cover
 * what lies in them, as the host's unranked footprint did). A host's primitives have no rank
 * and stay above all of them.
 */
export const PRIMITIVE_RANK = {
  priceAlerts: 1,
  drawings: 2,
  footprint: 3,
} as const;

interface RankedPrimitive {
  primitive: ISeriesPrimitive<Time>;
  rank: number;
}

/**
 * Primitives of extensions on the price series, in rank order (a later one draws over an
 * earlier one): attaching one below primitives already there detaches and reattaches those, so
 * the order does not depend on the order of the calls. The series is rebuilt when the chart
 * type changes, so they move from the old one to the new one.
 */
export class PrimitiveRegistry {
  private items: RankedPrimitive[] = [];
  private series: PrimitiveHost | null = null;

  /**
   * Attaches a primitive, without a rank above every ranked one; one already attached stays as
   * it is, and the remover still works.
   */
  attach(primitive: ISeriesPrimitive<Time>, rank = Infinity): () => void {
    if (!this.has(primitive)) this.insert({ primitive, rank });
    return () => {
      if (!this.has(primitive)) return;
      this.items = this.items.filter((item) => item.primitive !== primitive);
      this.series?.detachPrimitive(primitive);
    };
  }

  /** Moves every primitive to `series`; call it before the old series leaves the chart. */
  moveTo(series: PrimitiveHost): void {
    if (series === this.series) return;
    const previous = this.series;
    this.items.forEach(({ primitive }) => {
      previous?.detachPrimitive(primitive);
      series.attachPrimitive(primitive);
    });
    this.series = series;
  }

  /** Detaches everything; `chart.remove()` does not call `detached()` on its own. */
  detachAll(): void {
    this.items.forEach(({ primitive }) =>
      this.series?.detachPrimitive(primitive),
    );
    this.items = [];
    this.series = null;
  }

  private has(primitive: ISeriesPrimitive<Time>): boolean {
    return this.items.some((item) => item.primitive === primitive);
  }

  /** Puts the item after every one of its rank or lower; the ones above it go on again. */
  private insert(item: RankedPrimitive): void {
    const index = this.items.findIndex((other) => other.rank > item.rank);
    const above = index === -1 ? [] : this.items.slice(index);
    const below = index === -1 ? this.items : this.items.slice(0, index);
    above.forEach(({ primitive }) => this.series?.detachPrimitive(primitive));
    this.items = [...below, item, ...above];
    [item, ...above].forEach(({ primitive }) =>
      this.series?.attachPrimitive(primitive),
    );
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
