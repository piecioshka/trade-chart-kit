import { CrosshairMode } from 'lightweight-charts';
import { describe, expect, it } from 'vitest';
import { DEFAULT_DISPLAY } from '../types';
import {
  MARGIN_UNIT_PX,
  OPENING_BAR_SPACING,
  displayOptions,
  marginForBars,
} from './chartOptions';

describe('displayOptions', () => {
  it('keeps the crosshair free by default', () => {
    expect(displayOptions(DEFAULT_DISPLAY).crosshair?.mode).toBe(
      CrosshairMode.Normal,
    );
  });

  it('snaps the crosshair to the bars with the magnet', () => {
    const display = { ...DEFAULT_DISPLAY, crosshairMagnet: true };
    expect(displayOptions(display).crosshair?.mode).toBe(CrosshairMode.Magnet);
  });
});

describe('marginForBars', () => {
  it('turns blank candles into margin units', () => {
    expect(marginForBars(5, 1.5)).toBe((5 * 1.5) / 6);
  });

  it('is zero without candles', () => {
    expect(marginForBars(0, 3)).toBe(0);
  });

  it('inverts the core offset', () => {
    const margin = marginForBars(8, OPENING_BAR_SPACING);
    expect((margin * MARGIN_UNIT_PX) / OPENING_BAR_SPACING).toBeCloseTo(8);
  });
});
