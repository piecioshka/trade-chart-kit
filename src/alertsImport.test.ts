// @vitest-environment node
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('imports the React-free alerts entry on a server without a DOM', async () => {
  expect(typeof window).toBe('undefined');
  expect(typeof document).toBe('undefined');
  const alerts = await import('trade-chart-kit/alerts');
  expect(Object.keys(alerts).sort()).toEqual([
    'DARK_ALERT_COLORS',
    'LIGHT_ALERT_COLORS',
    'UserPriceAlerts',
  ]);
  expect(typeof alerts.UserPriceAlerts).toBe('function');
});

it('builds the alerts entry without React', () => {
  const code = readFileSync(
    new URL('../dist/alerts.js', import.meta.url),
    'utf8',
  );
  expect(code).not.toMatch(/react/i);
});
