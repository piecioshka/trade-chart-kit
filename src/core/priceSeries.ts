import {
  AreaSeries,
  BarSeries,
  BaselineSeries,
  CandlestickSeries,
  HistogramSeries,
  LineSeries,
  LineStyle,
  LineType,
  type IChartApi,
  type ISeriesApi,
  type SeriesPartialOptionsMap,
  type SeriesType,
} from 'lightweight-charts';
import { colorWithOpacity, type ChartPalette } from '../palette';
import { heikinAshi } from '../math/chartTypes';
import {
  averageClose,
  closedBarsOf,
  nextHeikinAshi,
  sameClosedBars,
  toLineWidth,
  type ClosedBars,
} from '../math/chartControllerMath';
import { toTime } from '../time/time';
import type { Candle, ChartDisplay, ChartType, LineDash } from '../types';
import { gradientColor, type GradientRange } from './lineGradient';

/** The styles furthest apart: the library's `Dashed` and `Dotted` look alike on a thin line. */
export const LINE_STYLES: Record<LineDash, LineStyle> = {
  solid: LineStyle.Solid,
  dashed: LineStyle.LargeDashed,
  dotted: LineStyle.SparseDotted,
};

/** Chart types drawn as a line, which take the line width and style. */
export const LINE_CHART_TYPES: ReadonlySet<ChartType> = new Set([
  'line',
  'step',
  'lineMarkers',
  'area',
  'baseline',
]);

/** Colors of the price, the theme's unless the display overrides up and down. */
export interface PriceColors {
  up: string;
  down: string;
  line: string;
}

/**
 * Candles are drawn by the candle series itself; every other type has its own series. The
 * footprint is not part of the core, so its type shows the candles.
 */
export const candlesShown = (type: ChartType): boolean =>
  type === 'candles' || type === 'hollow' || type === 'footprint';

export const bar = (candle: Candle) => ({
  time: toTime(candle.time),
  open: candle.open,
  high: candle.high,
  low: candle.low,
  close: candle.close,
});

export const volumeBar = (candle: Candle, palette: ChartPalette) => ({
  time: toTime(candle.time),
  value: candle.volume,
  color: candle.close >= candle.open ? palette.volumeUp : palette.volumeDown,
});

export function closePoint(
  candle: Candle,
  type: ChartType,
  colors: PriceColors,
  gradient: GradientRange | null = null,
) {
  const point = { time: toTime(candle.time), value: candle.close };
  if (gradient)
    return { ...point, color: gradientColor(candle.close, gradient) };
  if (type !== 'columns') return point;
  const color = candle.close >= candle.open ? colors.up : colors.down;
  return { ...point, color: colorWithOpacity(color, 60) };
}

/** The data of a price series of `type`. */
export function priceData(
  type: ChartType,
  candles: readonly Candle[],
  colors: PriceColors,
  gradient: GradientRange | null = null,
) {
  if (type === 'heikinAshi') return heikinAshi(candles).map(bar);
  if (type === 'bars') return candles.map(bar);
  return candles.map((candle) => closePoint(candle, type, colors, gradient));
}

const candleColors = ({ up, down }: PriceColors) => ({
  upColor: up,
  downColor: down,
  borderUpColor: up,
  borderDownColor: down,
  wickUpColor: up,
  wickDownColor: down,
});

const baselineColors = ({ up, down }: PriceColors) => ({
  topLineColor: up,
  topFillColor1: colorWithOpacity(up, 28),
  topFillColor2: colorWithOpacity(up, 4),
  bottomLineColor: down,
  bottomFillColor1: colorWithOpacity(down, 4),
  bottomFillColor2: colorWithOpacity(down, 28),
});

const barColors = ({ up, down }: PriceColors) => ({
  upColor: up,
  downColor: down,
});

const areaColors = ({ line }: PriceColors) => ({
  lineColor: line,
  topColor: colorWithOpacity(line, 28),
  bottomColor: colorWithOpacity(line, 2),
});

const lineColors = ({ line }: PriceColors) => ({ color: line });

type SeriesFactory = (
  chart: IChartApi,
  colors: PriceColors,
  candles: readonly Candle[],
) => ISeriesApi<SeriesType>;

function lineSeries(lineType: LineType, markers: boolean): SeriesFactory {
  return (chart, colors) =>
    chart.addSeries(
      LineSeries,
      { ...lineColors(colors), lineType, pointMarkersVisible: markers },
      0,
    );
}

/** The series of every chart type the candle series does not draw itself. */
const SERIES_FACTORIES: Partial<Record<ChartType, SeriesFactory>> = {
  bars: (chart, colors) =>
    chart.addSeries(BarSeries, { ...barColors(colors), thinBars: false }, 0),
  heikinAshi: (chart, colors) =>
    chart.addSeries(CandlestickSeries, candleColors(colors), 0),
  area: (chart, colors) => chart.addSeries(AreaSeries, areaColors(colors), 0),
  baseline: (chart, colors, candles) =>
    chart.addSeries(
      BaselineSeries,
      {
        baseValue: { type: 'price', price: averageClose(candles) },
        ...baselineColors(colors),
      },
      0,
    ),
  columns: (chart) => chart.addSeries(HistogramSeries, {}, 0),
  line: lineSeries(LineType.Simple, false),
  lineMarkers: lineSeries(LineType.Simple, true),
  step: lineSeries(LineType.WithSteps, false),
};

/** A new series on the main pane that draws the price as `type`. */
export function createPriceSeries(
  chart: IChartApi,
  type: ChartType,
  colors: PriceColors,
  candles: readonly Candle[],
): ISeriesApi<SeriesType> {
  const factory = SERIES_FACTORIES[type] ?? lineSeries(LineType.Simple, false);
  return factory(chart, colors, candles);
}

type PriceSeriesOptions = SeriesPartialOptionsMap[SeriesType];

/** The colors of a chart type's series, for a theme change on the series that is there. */
const SERIES_COLORS: Partial<
  Record<ChartType, (colors: PriceColors) => PriceSeriesOptions>
> = {
  bars: barColors,
  heikinAshi: candleColors,
  area: areaColors,
  baseline: baselineColors,
  // Columns take their colors with the data.
  columns: () => ({}),
};

/**
 * New colors on an existing price series of `type`; the series stays, so extensions keep it.
 * Columns color each bar, so their data goes again too.
 */
export function recolorPriceSeries(
  series: ISeriesApi<SeriesType>,
  type: ChartType,
  colors: PriceColors,
  candles: readonly Candle[],
): void {
  const options = (SERIES_COLORS[type] ?? lineColors)(colors);
  series.applyOptions(options);
  if (type === 'columns') series.setData(priceData(type, candles, colors));
}

/** The last closed Heikin Ashi bar, so a live update needs only one more. */
export class HeikinAshiTail {
  private bars: ClosedBars = closedBarsOf([]);
  private previous: Candle | undefined;

  /** The Heikin Ashi bar of the newest candle. */
  next(candles: readonly Candle[], last: Candle): Candle {
    const bars = closedBarsOf(candles);
    if (!sameClosedBars(bars, this.bars)) {
      this.bars = bars;
      this.previous = heikinAshi(candles.slice(0, -1)).at(-1);
    }
    return nextHeikinAshi(this.previous, last);
  }
}

/** The newest point of a price series after a live update. */
export function updatePriceSeries(
  series: ISeriesApi<SeriesType>,
  type: ChartType,
  candles: readonly Candle[],
  colors: PriceColors,
  tail: HeikinAshiTail,
  gradient: GradientRange | null = null,
): void {
  const last = candles.at(-1);
  if (!last) return;
  if (type === 'heikinAshi') series.update(bar(tail.next(candles, last)));
  else if (type === 'bars') series.update(bar(last));
  else series.update(closePoint(last, type, colors, gradient));
}

/**
 * Options of the candle series: see-through when another type draws the price or the price is
 * hidden, hollow up candles for `hollow`, every body empty with the display's `hollow`.
 */
export function candleLook(
  type: ChartType,
  display: Pick<ChartDisplay, 'hollow' | 'borders' | 'wicks'>,
  colors: PriceColors,
  priceVisible = true,
) {
  const hidden = !candlesShown(type) || !priceVisible;
  const hollow = type === 'hollow' || display.hollow;
  const color = (value: string) => (hidden ? 'transparent' : value);
  return {
    upColor: hollow ? 'transparent' : color(colors.up),
    downColor: display.hollow ? 'transparent' : color(colors.down),
    borderUpColor: color(colors.up),
    borderDownColor: color(colors.down),
    wickUpColor: color(colors.up),
    wickDownColor: color(colors.down),
    borderVisible: hollow || display.borders,
    wickVisible: display.wicks,
  };
}

/** The last price line and label, on whichever series draws the price. */
export function lastPriceLook(
  display: Pick<
    ChartDisplay,
    | 'lastPriceLine'
    | 'lastPriceLabel'
    | 'lastPriceLineWidth'
    | 'lastPriceLineDash'
  >,
  color: string,
) {
  return {
    priceLineVisible: display.lastPriceLine,
    priceLineWidth: toLineWidth(display.lastPriceLineWidth),
    priceLineStyle: LINE_STYLES[display.lastPriceLineDash],
    lastValueVisible: display.lastPriceLabel,
    priceLineColor: color,
  };
}

/** Line width and style of the line chart types. */
export function lineLook(
  type: ChartType,
  display: Pick<ChartDisplay, 'lineChartWidth' | 'lineChartDash'>,
) {
  if (!LINE_CHART_TYPES.has(type)) return {};
  return {
    lineWidth: toLineWidth(display.lineChartWidth),
    lineStyle: LINE_STYLES[display.lineChartDash],
  };
}
