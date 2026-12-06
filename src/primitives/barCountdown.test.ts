import { describe, expect, it } from 'vitest';
import { formatCountdown } from './barCountdown';

describe('formatCountdown', () => {
  it('shows minutes and seconds under an hour', () => {
    expect(formatCountdown(102)).toBe('01:42');
    expect(formatCountdown(59.9)).toBe('00:59');
  });

  it('adds hours under a day and days beyond', () => {
    expect(formatCountdown(3 * 3600 + 5 * 60 + 9)).toBe('03:05:09');
    expect(formatCountdown(2 * 86_400 + 4 * 3600)).toBe('2d 04h');
  });

  it('stops at zero once the bar is due', () => {
    expect(formatCountdown(-5)).toBe('00:00');
  });
});
