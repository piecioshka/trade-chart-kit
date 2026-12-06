import { describe, expect, it } from 'vitest';
import * as kit from './index';

describe('trade-chart-kit', () => {
  it('exports VERSION', () => {
    expect(Object.keys(kit)).toContain('VERSION');
  });

  it('exposes VERSION as a semver string', () => {
    expect(typeof kit.VERSION).toBe('string');
    expect(kit.VERSION).toMatch(/^\d+\.\d+\.\d+/);
  });
});
