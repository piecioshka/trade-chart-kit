import { CrosshairMode } from 'lightweight-charts';
import { describe, expect, it } from 'vitest';
import { DEFAULT_DISPLAY } from '../types';
import { displayOptions } from './chartOptions';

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
