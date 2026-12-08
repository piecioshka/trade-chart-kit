import type { ISeriesPrimitive, Time } from 'lightweight-charts';
import { describe, expect, it, vi } from 'vitest';
import {
  HandlerList,
  PRIMITIVE_RANK,
  PrimitiveRegistry,
  once,
} from './extensions';

/** A primitive `toEqual` tells apart from every other one: functions compare by identity. */
const newPrimitive = (): ISeriesPrimitive<Time> => ({
  updateAllViews: () => undefined,
});

const host = () => ({
  attachPrimitive: vi.fn<(item: ISeriesPrimitive<Time>) => void>(),
  detachPrimitive: vi.fn<(item: ISeriesPrimitive<Time>) => void>(),
});

describe('HandlerList', () => {
  it('removes only its own entry when one function is added twice', () => {
    const list = new HandlerList<[number]>();
    const handler = vi.fn();
    const removeFirst = list.add(handler);
    list.add(handler);
    removeFirst();
    removeFirst();
    list.emit(1);
    expect(handler).toHaveBeenCalledTimes(1);
    expect(list.count()).toBe(1);
  });

  it('stops at the first handler that handled the event', () => {
    const list = new HandlerList<[], boolean | void>();
    const later = vi.fn();
    list.add(() => undefined);
    list.add(() => true);
    list.add(later);
    expect(list.handled()).toBe(true);
    expect(later).not.toHaveBeenCalled();
  });
});

describe('PrimitiveRegistry', () => {
  it('attaches a primitive once and its remover still detaches it', () => {
    const registry = new PrimitiveRegistry();
    const series = host();
    registry.moveTo(series);
    const item = newPrimitive();
    registry.attach(item);
    const remove = registry.attach(item);
    expect(series.attachPrimitive).toHaveBeenCalledTimes(1);
    remove();
    remove();
    expect(series.detachPrimitive).toHaveBeenCalledTimes(1);
  });

  it('moves the primitives to a new series', () => {
    const registry = new PrimitiveRegistry();
    const first = host();
    const second = host();
    const item = newPrimitive();
    registry.moveTo(first);
    registry.attach(item);
    registry.moveTo(second);
    expect(first.detachPrimitive).toHaveBeenCalledWith(item);
    expect(second.attachPrimitive).toHaveBeenCalledWith(item);
  });
});

describe('PrimitiveRegistry ranks', () => {
  /** A series that lists what is attached to it, bottom first. */
  const listing = () => {
    const order: ISeriesPrimitive<Time>[] = [];
    return {
      order,
      attachPrimitive: (item: ISeriesPrimitive<Time>) => order.push(item),
      detachPrimitive: (item: ISeriesPrimitive<Time>) =>
        order.splice(order.indexOf(item), 1),
    };
  };

  it('puts a lower rank under the ones attached before it', () => {
    const registry = new PrimitiveRegistry();
    const series = listing();
    registry.moveTo(series);
    const low = newPrimitive();
    const high = newPrimitive();
    const unranked = newPrimitive();
    registry.attach(high, 2);
    registry.attach(unranked);
    registry.attach(low, 1);
    expect(series.order).toEqual([low, high, unranked]);
  });

  it('draws the drawings over the alerts, the alerts over the footprint, whatever the order', () => {
    const registry = new PrimitiveRegistry();
    const series = listing();
    registry.moveTo(series);
    const footprint = newPrimitive();
    const drawings = newPrimitive();
    const alerts = newPrimitive();
    const unranked = newPrimitive();
    registry.attach(drawings, PRIMITIVE_RANK.drawings);
    registry.attach(unranked);
    registry.attach(alerts, PRIMITIVE_RANK.priceAlerts);
    registry.attach(footprint, PRIMITIVE_RANK.footprint);
    expect(series.order).toEqual([footprint, alerts, drawings, unranked]);
  });

  it('keeps the rank order on the next series', () => {
    const registry = new PrimitiveRegistry();
    const low = newPrimitive();
    const high = newPrimitive();
    registry.attach(high, 2);
    registry.attach(low, 1);
    const series = listing();
    registry.moveTo(series);
    expect(series.order).toEqual([low, high]);
  });
});

describe('once', () => {
  it('runs the action on the first call only', () => {
    const action = vi.fn();
    const run = once(action);
    run();
    run();
    expect(action).toHaveBeenCalledTimes(1);
  });
});
