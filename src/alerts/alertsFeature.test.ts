// @vitest-environment jsdom
import type { ISeriesPrimitive, Time } from 'lightweight-charts';
import { describe, expect, it, vi } from 'vitest';
import { CHART_PALETTES, mix } from '../palette';
import { pointerLists } from '../core/coreChart';
import type { ChartExtensions, PointerHit } from '../core/types';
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

const hit = (y: number): PointerHit => ({
  x: 1,
  y,
  time: null,
  price: null,
  event: new MouseEvent('dblclick'),
});

function setup() {
  const pointer = pointerLists();
  const attach = vi.fn<(p: ISeriesPrimitive<Time>) => () => void>(() => detach);
  const detach = vi.fn();
  const extensions: Pick<
    ChartExtensions,
    'attachPrimitive' | 'onPointer' | 'timeAt' | 'candles'
  > = {
    attachPrimitive: attach,
    onPointer: (type, handler) => pointer[type].add(handler),
    timeAt: () => null,
    candles: () => [],
  };
  const plugin = {
    setAlerts: vi.fn(),
    setColors: vi.fn(),
    setLineStyle: vi.fn(),
    setSelected: vi.fn(),
    alertIdAt: vi.fn<(y: number) => string | null>(() => 'a'),
  } satisfies AlertsPlugin;
  const events = { onAlertEdit: vi.fn() };
  const feature = new AlertsFeature({
    extensions,
    events: () => events,
    state: () => ({
      palette: CHART_PALETTES.dark,
      display: DEFAULT_DISPLAY,
      precision: 2,
      paneHeight: 500,
    }),
    createPlugin: () => ({ ...plugin, ...primitive }),
  });
  return { pointer, attach, detach, plugin, events, feature };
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
});
