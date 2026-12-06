import { describe, expect, it, vi } from 'vitest';
import { UserPriceAlerts } from './user-price-alerts';

function makeAlerts(): UserPriceAlerts {
  return new UserPriceAlerts({
    onAdd: vi.fn(),
    onRemove: vi.fn(),
    onMove: vi.fn(),
    onSelect: vi.fn(),
    labelText: (alert) => `crossing ${alert.price}`,
  });
}

describe('UserPriceAlerts before it is attached', () => {
  it('returns the alerts it was given', () => {
    const alerts = makeAlerts();
    alerts.setAlerts([{ id: 'a', price: 10 }]);
    expect(alerts.alerts()).toEqual([{ id: 'a', price: 10 }]);
  });

  it('empties the list when set to none after some alerts', () => {
    const alerts = makeAlerts();
    alerts.setAlerts([{ id: 'a', price: 10 }]);
    expect(() => alerts.setAlerts([])).not.toThrow();
    expect(alerts.alerts()).toEqual([]);
  });

  it('selects an alert without throwing', () => {
    const alerts = makeAlerts();
    alerts.setAlerts([{ id: 'a', price: 10 }]);
    expect(() => alerts.setSelected('a')).not.toThrow();
  });

  it('finds no alert at a coordinate', () => {
    expect(makeAlerts().alertIdAt(5)).toBeNull();
  });
});
