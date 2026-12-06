// @vitest-environment jsdom
import type { ISeriesPrimitive, Time } from 'lightweight-charts';
import { describe, expect, it, vi } from 'vitest';
import { CHART_PALETTES, mix } from '../palette';
import { pointerLists } from '../core/coreChart';
import type {
  ChartExtensions,
  PointerHit,
  TradeChartEvents,
} from '../core/types';
import type { UserPriceAlertsOptions } from './plugin/user-price-alerts';
import { DEFAULT_DISPLAY } from '../types';
import {
  AlertsFeature,
  alertColors,
  visibleAlerts,
  type AlertsPlugin,
} from './alertsFeature';

describe('alertColors', () => {
  it('maps the palette to the plugin colors', () => {
    const p = CHART_PALETTES.dark;
    expect(alertColors(p)).toEqual({
      main: p.alert,
      hover: p.alert,
      onMain: '#ffffff',
      labelBackground: p.alertLabel.background,
      labelText: p.alertLabel.text,
      removeHover: p.alertLabel.removeHover,
      divider: p.alertLabel.divider,
      marker: p.alertMarker,
      button: p.crosshairLabel,
      buttonHover: mix(p.crosshairLabel, 0.15),
    });
  });
});

describe('visibleAlerts', () => {
  const alerts = [{ id: 'a', price: 1 }];
  it('is empty when the lines are hidden', () => {
    expect(
      visibleAlerts(alerts, { ...DEFAULT_DISPLAY, alertLines: false }),
    ).toEqual([]);
  });
  it('keeps the list when the lines are shown', () => {
    expect(visibleAlerts(alerts, DEFAULT_DISPLAY)).toEqual(alerts);
  });
});

const hit = (y: number, x = 1, button = 0): PointerHit => ({
  x,
  y,
  time: null,
  price: null,
  event: new MouseEvent('dblclick', { button }),
});

function setup(candles: { time: number }[] = [], timeAt = -1) {
  const pointer = pointerLists();
  const attach = vi.fn<(p: ISeriesPrimitive<Time>) => () => void>(() => detach);
  const detach = vi.fn();
  const extensions: Pick<
    ChartExtensions,
    'attachPrimitive' | 'onPointer' | 'timeAt' | 'candles' | 'releaseInput'
  > = {
    attachPrimitive: attach,
    onPointer: (type, handler) => pointer[type].add(handler),
    timeAt: () => (timeAt < 0 ? null : timeAt),
    releaseInput: vi.fn(),
    candles: () =>
      candles.map((c) => ({
        ...c,
        open: 0,
        high: 0,
        low: 0,
        close: 0,
        volume: 0,
      })),
  };
  const plugin = {
    setAlerts: vi.fn(),
    setColors: vi.fn(),
    setLineStyle: vi.fn(),
    setSelected: vi.fn(),
    alertIdAt: vi.fn<(y: number) => string | null>(() => 'a'),
    grabbableAt: vi.fn<(y: number) => string | null>(() => 'a'),
    hitsControl: vi.fn<(x: number, y: number) => boolean>(() => false),
    setInputEnabled: vi.fn(),
  } satisfies AlertsPlugin;
  const events: TradeChartEvents = {
    onAlertEdit: vi.fn(),
    onAlertPlus: vi.fn(),
  };
  const created: UserPriceAlertsOptions[] = [];
  const feature = new AlertsFeature({
    extensions,
    events: () => events,
    state: () => ({
      palette: CHART_PALETTES.dark,
      display: DEFAULT_DISPLAY,
      precision: 2,
      paneHeight: 500,
      paneWidth: 800,
    }),
    createPlugin: (options) => {
      created.push(options);
      return { ...plugin, ...primitive };
    },
  });
  return { pointer, attach, detach, plugin, events, feature, created };
}
const primitive: ISeriesPrimitive<Time> = {};

describe('AlertsFeature', () => {
  it('handles a double-click on a line before app handlers', () => {
    const { pointer, plugin, events, feature } = setup();
    const app = vi.fn();
    pointer.dblclick.add(app);
    feature.sync(true);
    expect(pointer.dblclick.handled(hit(10))).toBe(true);
    expect(app).not.toHaveBeenCalled();
    expect(plugin.alertIdAt).toHaveBeenCalledWith(10);
    expect(events.onAlertEdit).toHaveBeenCalledWith('a');
  });

  it('lets the event through off a line and while the feature is off', () => {
    const { pointer, plugin, feature } = setup();
    const app = vi.fn();
    pointer.down.add(app);
    expect(pointer.down.handled(hit(10))).toBe(false);
    expect(app).toHaveBeenCalledTimes(1);
    feature.sync(true);
    plugin.alertIdAt.mockReturnValue(null);
    pointer.down.handled(hit(10));
    expect(app).toHaveBeenCalledTimes(2);
  });

  it('keeps a press on a line from later handlers', () => {
    const { pointer, feature } = setup();
    const app = vi.fn();
    pointer.down.add(app);
    feature.sync(true);
    expect(pointer.down.handled(hit(10))).toBe(true);
    expect(app).not.toHaveBeenCalled();
  });

  it('attaches and detaches the plugin once', () => {
    const { attach, detach, feature } = setup();
    feature.sync(true);
    feature.sync(true);
    expect(attach).toHaveBeenCalledTimes(1);
    feature.sync(false);
    feature.sync(false);
    expect(detach).toHaveBeenCalledTimes(1);
  });

  it('answers null below the main pane', () => {
    const { feature } = setup();
    feature.sync(true);
    expect(feature.alertIdAt(600)).toBeNull();
    expect(feature.alertIdAt(100)).toBe('a');
  });

  it('does not claim a right press or a press over the price scale', () => {
    const { pointer, feature } = setup();
    const app = vi.fn();
    pointer.down.add(app);
    feature.sync(true);
    expect(pointer.down.handled(hit(10, 1, 2))).toBe(false);
    expect(pointer.down.handled(hit(10, 900))).toBe(false);
    expect(app).toHaveBeenCalledTimes(2);
  });

  it('does not claim a press the plugin does not take for a drag', () => {
    const { pointer, plugin, feature } = setup();
    feature.sync(true);
    plugin.grabbableAt.mockReturnValue(null);
    expect(pointer.down.handled(hit(10))).toBe(false);
  });

  it('answers null for alertIdAt while the feature is off', () => {
    expect(setup().feature.alertIdAt(10)).toBeNull();
  });

  it('maps the plus to the bar under x, the newest bar, or 0', () => {
    const plus = (candles: { time: number }[], timeAt: number) => {
      const { events, created, feature } = setup(candles, timeAt);
      feature.sync(true);
      created[0]?.onAdd(5, { x: 3, y: 4 });
      return vi.mocked(events.onAlertPlus ?? vi.fn()).mock.calls[0]?.[0];
    };
    expect(plus([{ time: 7 }], 100)).toEqual({
      time: 100,
      price: 5,
      x: 3,
      y: 4,
    });
    expect(plus([{ time: 7 }, { time: 9 }], -1)).toMatchObject({ time: 9 });
    expect(plus([], -1)).toMatchObject({ time: 0 });
  });

  it('labels an alert at the chart precision unless the host does', () => {
    const { created, feature } = setup();
    feature.sync(true);
    expect(created[0]?.labelText({ id: 'a', price: 1.5 })).toBe('Alert 1.50');
    const custom = setup();
    custom.events.alertLabel = (alert) => `A ${alert.id}`;
    custom.feature.sync(true);
    expect(custom.created[0]?.labelText({ id: 'x', price: 1 })).toBe('A x');
  });
});
