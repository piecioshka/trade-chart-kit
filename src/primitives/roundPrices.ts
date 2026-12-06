import {
  PriceScaleMode,
  type IPrimitivePaneView,
  type ISeriesPrimitive,
  type PriceFormat,
  type SeriesAttachedParameter,
  type Time,
} from 'lightweight-charts';
import {
  FIGURE_SPACE,
  padPrice,
  scaleFormat,
} from '../math/chartControllerMath';

/** Length of a tick mark on the scale, which the library leaves room for. */
const TICK_LENGTH = 5;

/**
 * The round ones of the prices on a scale: multiples of the first power of ten
 * above the step between them (84.00 among 83.90, 84.10; 90 among 89, 91).
 */
export function roundPrices(prices: readonly number[]): number[] {
  const sorted = [...prices].sort((a, b) => a - b);
  const gaps = sorted
    .slice(1)
    .map((price, index) => price - (sorted[index] ?? price))
    .filter((gap) => gap > 0);
  if (gaps.length === 0) return [];
  const step = Math.min(...gaps);
  // The small shift keeps a step of 0.0999... from counting as under 0.1.
  const unit = 10 ** (Math.floor(Math.log10(step) + 1e-6) + 1);
  return prices.filter(
    (price) => Math.abs(price / unit - Math.round(price / unit)) < 1e-6,
  );
}

/**
 * Draws the round prices of the scale in bold. The library has one font for
 * them all, so it gets blank labels there and this draws the text instead.
 */
export class RoundPricesPrimitive implements ISeriesPrimitive<Time> {
  private params: SeriesAttachedParameter<Time> | null = null;
  private prices: number[] = [];
  private precision = 2;
  private readonly views: readonly IPrimitivePaneView[] = [
    {
      // Over the scale's background, under the labels of lines and prices.
      zOrder: () => 'normal',
      renderer: () => ({
        draw: (target) =>
          target.useMediaCoordinateSpace(({ context }) => this.draw(context)),
      }),
    },
  ];

  attached(params: SeriesAttachedParameter<Time>): void {
    this.params = params;
  }

  detached(): void {
    this.params = null;
  }

  priceAxisPaneViews(): readonly IPrimitivePaneView[] {
    return this.views;
  }

  /** The format of the price series, which tells this what the scale shows. */
  format(precision: number): PriceFormat {
    this.precision = precision;
    return {
      ...scaleFormat(precision),
      tickmarksFormatter: (prices: number[]) => {
        this.prices = this.showsPrices() ? roundPrices(prices) : [];
        const round = new Set(this.prices);
        return prices.map((price) =>
          round.has(price) ? '' : padPrice(price, precision),
        );
      },
    };
  }

  /** Not percent or an index of 100. */
  private showsPrices(): boolean {
    const mode = this.params?.series.priceScale().options().mode;
    return (
      mode === PriceScaleMode.Normal || mode === PriceScaleMode.Logarithmic
    );
  }

  private draw(context: CanvasRenderingContext2D): void {
    const params = this.params;
    if (!params || !this.showsPrices()) return;
    const { fontSize, fontFamily, textColor } = params.chart.options().layout;
    context.font = `${fontSize}px ${fontFamily}`;
    // The space before the price, in the plain font of the other prices.
    const indent = context.measureText(FIGURE_SPACE).width;
    context.font = `bold ${fontSize}px ${fontFamily}`;
    context.fillStyle =
      params.series.priceScale().options().textColor ?? textColor;
    context.textAlign = 'left';
    context.textBaseline = 'middle';
    // Where the library starts its own labels.
    const x = Math.round(TICK_LENGTH + (fontSize / 12) * TICK_LENGTH);
    this.prices.forEach((price) => {
      const y = params.series.priceToCoordinate(price);
      if (y === null) return;
      const text = price.toFixed(this.precision);
      const metrics = context.measureText(text);
      const correction =
        (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) /
        2;
      context.fillText(text, x + indent, y + correction);
    });
  }
}
