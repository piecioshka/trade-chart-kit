import { describe, expect, it } from 'vitest';
import { formatSize } from './format';

describe('formatSize', () => {
  it('keeps sizes short, tiny ones with their first digits', () => {
    expect(formatSize(3)).toBe('3');
    expect(formatSize(0)).toBe('0');
    expect(formatSize(0.254)).toBe('0.254');
    expect(formatSize(0.00342)).toBe('0.0034');
    expect(formatSize(1.234)).toBe('1.23');
    expect(formatSize(42.6)).toBe('43');
    expect(formatSize(1500)).toBe('1.5K');
    expect(formatSize(12_400)).toBe('12K');
    expect(formatSize(-1497)).toBe('-1.5K');
    expect(formatSize(2_100_000)).toBe('2.1M');
  });

  it('keeps two significant digits for tight cells', () => {
    expect(formatSize(0.2799, true)).toBe('0.28');
    expect(formatSize(0.00142, true)).toBe('0.0014');
    expect(formatSize(3.27, true)).toBe('3.3');
  });
});
