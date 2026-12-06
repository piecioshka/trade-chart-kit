import { PriceScaleMode, type IPriceScaleApi } from 'lightweight-charts';
import { zoomPriceRange, type PriceRange } from './chartControllerMath';

/** Far above any offset the chart picks, so the probe never rounds to zero. */
const PROBE_OFFSET = 20;

/** Prices in the units of the chart's logarithmic scale. */
const toLogUnits = ({ from, to }: PriceRange, offset: number): PriceRange => {
  const convert = (price: number) => Math.log10(price + 10 ** -offset) + offset;
  return { from: convert(from), to: convert(to) };
};

/**
 * Shows a range of prices on a logarithmic scale. The chart reads the range in
 * prices but takes it in its own units, shifted by an offset that depends on
 * the prices; a trial range tells which one.
 */
function setLogRange(scale: IPriceScaleApi, range: PriceRange): void {
  scale.setVisibleRange(toLogUnits(range, PROBE_OFFSET));
  const probe = scale.getVisibleRange();
  if (!probe) return;
  const shift = Math.round(Math.log10(probe.to / range.to));
  scale.setVisibleRange(toLogUnits(range, PROBE_OFFSET - shift));
}

/** Zooms price scales around their middle. */
export class PriceZoom {
  /**
   * The range last set on a logarithmic scale, and how the chart reports it:
   * rounded to a price step, which would swallow the small steps of a trackpad.
   */
  private last: { exact: PriceRange; reported: PriceRange } | null = null;

  zoom(scale: IPriceScaleApi, factor: number): void {
    const { mode } = scale.options();
    const range = scale.getVisibleRange();
    if (!range) return;
    if (mode === PriceScaleMode.Normal)
      scale.setVisibleRange(zoomPriceRange(range, factor, false));
    // A percentage scale always fits its prices; it cannot be dragged either.
    if (mode !== PriceScaleMode.Logarithmic) return;
    const same =
      this.last?.reported.from === range.from &&
      this.last.reported.to === range.to;
    const exact = zoomPriceRange(
      same && this.last ? this.last.exact : range,
      factor,
      true,
    );
    setLogRange(scale, exact);
    const reported = scale.getVisibleRange();
    this.last = reported && { exact, reported };
  }
}
