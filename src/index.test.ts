import { describe, expect, it } from 'vitest';
import * as kit from './index';

describe('trade-chart-kit', () => {
  it('exports VERSION', () => {
    expect(Object.keys(kit)).toContain('VERSION');
  });
});
