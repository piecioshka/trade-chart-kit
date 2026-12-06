import type {
  IChartApi,
  ISeriesApi,
  ISeriesPrimitive,
  LogicalRange,
  SeriesType,
  Time,
} from 'lightweight-charts';
import { colorWithOpacity, type ChartPalette } from '../palette';
import { toLineWidth } from '../math/chartControllerMath';
import { BarCountdownPrimitive } from '../primitives/barCountdown';
import {
  FutureTimeLabel,
  type FuturePoint,
} from '../primitives/futureTimeLabel';
import { HighLowLines } from '../primitives/highLow';
import { TimeLabels } from '../primitives/timeLabels';
import { hidesWeekends } from '../time/barTime';
import { SessionBreaksPrimitive } from '../time/sessionBreaks';
import { WeekendsPrimitive } from '../time/weekends';
import type { Candle, ChartDisplay, ChartTexts } from '../types';
import { LINE_STYLES, type PriceColors } from './priceSeries';
import type { CoreFeatures } from './types';

/** The weekend shading: the palette color at the display opacity. */
export const weekendFill = (
  palette: ChartPalette,
  display: ChartDisplay,
): string => colorWithOpacity(palette.weekend, display.weekendOpacity);

/** Where the bars sit in time: the input of the labels, the breaks and the shading. */
export interface BarClock {
  candles: readonly Candle[];
  timeframeSeconds: number;
  timeZone: string;
  /** The host hides the weekend bars: labels, breaks and times skip them, nothing is shaded. */
  skipWeekends: boolean;
}

/** Whether a chart hides its weekend bars; weekly and longer bars always stay. */
export const skipsWeekends = (
  offSessionBars: boolean,
  timeframeSeconds: number,
): boolean => !offSessionBars && hidesWeekends(timeframeSeconds);

/** What the time labels, the session breaks and the weekend shading get from a clock. */
export function clockParts({
  candles,
  timeframeSeconds,
  timeZone,
  skipWeekends,
}: BarClock) {
  const times = candles.map((candle) => candle.time);
  const at = { times, barSeconds: timeframeSeconds, timeZone, skipWeekends };
  return { labels: at, breaks: at, shaded: skipWeekends ? [] : times };
}

/**
 * The primitives every chart has, on the candle series: weekend shading, session breaks, time
 * labels, the future time label, the high and low lines and the bar countdown. The core passes
 * its time zone to every one of them; none relies on a default zone.
 */
export class CorePrimitives {
  private readonly weekends = new WeekendsPrimitive();
  private readonly sessionBreaks = new SessionBreaksPrimitive();
  private readonly timeLabels = new TimeLabels();
  private readonly futureTime = new FutureTimeLabel();
  private readonly highLow: HighLowLines;
  private readonly countdown = new BarCountdownPrimitive();

  constructor(private readonly series: ISeriesApi<SeriesType>) {
    this.highLow = new HighLowLines(series);
  }

  attach(chart: IChartApi): void {
    // Attached first, so the shading lies under the session breaks.
    this.all().forEach((primitive) => this.series.attachPrimitive(primitive));
    this.addGrid(chart);
  }

  /** `chart.remove()` does not call `detached()`, so the countdown's timer would keep running. */
  detach(): void {
    this.all().forEach((primitive) => this.series.detachPrimitive(primitive));
  }

  /** Vertical grid lines in panes added since the last call. */
  addGrid(chart: IChartApi): void {
    this.timeLabels.addGrid(chart);
  }

  setCandles(candles: readonly Candle[]): void {
    this.highLow.update(candles);
    this.countdown.update({ last: candles.at(-1) ?? null });
  }

  /** Bar times, bar length and time zone of the labels, breaks and shading. */
  setClock(clock: BarClock): void {
    const { labels, breaks, shaded } = clockParts(clock);
    this.timeLabels.update(labels);
    this.countdown.update({ barSeconds: clock.timeframeSeconds });
    this.sessionBreaks.setBreaks(
      breaks.times,
      breaks.barSeconds,
      breaks.timeZone,
      breaks.skipWeekends,
    );
    this.weekends.setTimes(shaded, clock.timeframeSeconds, clock.timeZone);
  }

  setRange(range: LogicalRange | null): void {
    this.highLow.setRange(range);
  }

  setFuturePoint(point: FuturePoint | null): void {
    this.futureTime.setPoint(point);
  }

  applyPalette(
    palette: ChartPalette,
    colors: PriceColors,
    display: ChartDisplay,
  ): void {
    this.sessionBreaks.update({ color: palette.sessionBreak });
    this.futureTime.setBackground(palette.crosshairLabel);
    this.timeLabels.update({ gridColor: palette.grid });
    this.weekends.update({ color: weekendFill(palette, display) });
    this.highLow.setColor(display.highLowColor ?? palette.highLow);
    this.countdown.update({
      up: colors.up,
      down: colors.down,
      fixed: palette.lastPriceLine,
    });
  }

  applyDisplay(display: ChartDisplay, palette: ChartPalette): void {
    this.highLow.setMode(display.highLowRange);
    this.highLow.setLine(
      toLineWidth(display.highLowWidth),
      LINE_STYLES[display.highLowDash],
    );
    this.highLow.setColor(display.highLowColor ?? palette.highLow);
    this.weekends.update({
      visible: display.weekends,
      color: weekendFill(palette, display),
    });
    this.timeLabels.update({
      grid: { visible: display.gridVertical, dash: display.gridDash },
    });
    this.sessionBreaks.update({
      visible: display.sessionBreaks,
      dash: display.sessionBreakDash,
      width: display.sessionBreakWidth,
    });
  }

  /** The high/low lines and the bar countdown, by the display and the features; both go with the price. */
  applyExtras(
    display: ChartDisplay,
    features: CoreFeatures,
    priceVisible = true,
  ): void {
    this.highLow.setVisible(
      display.highLow && features.highLow && priceVisible,
    );
    this.countdown.update({
      visible:
        display.barCountdown &&
        display.lastPriceLabel &&
        features.barCountdown &&
        priceVisible,
    });
  }

  applyTexts(texts: ChartTexts): void {
    this.highLow.setTitles(texts.high, texts.low);
    this.timeLabels.update({ months: texts.months });
  }

  private all(): ISeriesPrimitive<Time>[] {
    return [
      this.weekends,
      this.sessionBreaks,
      this.timeLabels,
      this.futureTime,
      this.highLow,
      this.countdown,
    ];
  }
}
