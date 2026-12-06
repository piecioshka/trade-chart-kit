import { describe, expect, it } from 'vitest';
import { CHART_PALETTES, colorWithOpacity, mix } from './palette';

describe('palette', () => {
  it('mixes a hue with white and black', () => {
    expect(mix('#2962ff', 1)).toBe('#ffffff');
    expect(mix('#2962ff', -1)).toBe('#000000');
    expect(mix('#000000', 0.5)).toBe('#808080');
  });

  it('makes hex and rgba colors more transparent', () => {
    expect(colorWithOpacity('#ff0000', 50)).toBe('rgba(255, 0, 0, 0.5)');
    expect(colorWithOpacity('rgba(38, 166, 154, 0.7)', 50)).toBe(
      'rgba(38, 166, 154, 0.35)',
    );
  });

  it('has a light and a dark chart palette', () => {
    expect(CHART_PALETTES.light.background).toBe('#ffffff');
    expect(CHART_PALETTES.dark.background).toBe('#0f0f0f');
  });
});
