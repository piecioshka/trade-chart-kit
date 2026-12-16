import type { Candle } from '../src/index';
import { STEP, candleAt, generateCandles, lastTimeFor } from './data';
import { fetchMarketBars, type MarketBars } from './hyperliquid';

/** The market bars of the timeframe on the chart, or null for the generated ones. */
export type Bars = MarketBars | null;

/**
 * The first bars of the page. `?data=generated` skips the market, as the e2e specs do, and so
 * does a market that does not answer: the playground works offline too.
 */
export async function loadFirstBars(): Promise<Bars> {
  try {
    return await fetchMarketBars(STEP);
  } catch (error) {
    console.warn('No market data, the playground shows generated bars', error);
    return null;
  }
}

export const wantsGenerated = (): boolean =>
  new URLSearchParams(window.location.search).get('data') === 'generated';

export interface Labels {
  watermark: string;
  title: string;
  instrument: string;
  note: string;
  chart: string;
}

const MARKET_LABELS: Labels = {
  watermark: 'BRENT',
  title: 'Brent',
  instrument: 'BRENTOIL perpetual',
  note: 'Hyperliquid',
  chart: 'Brent candlestick chart',
};

const GENERATED_LABELS: Labels = {
  watermark: 'DEMO',
  title: 'DEMO',
  instrument: 'Synthetic',
  note: 'Bar',
  chart: 'Synthetic candlestick chart',
};

/** The names on the chart. */
export const labelsOf = (bars: Bars): Labels =>
  bars ? MARKET_LABELS : GENERATED_LABELS;

/** The newest `count` bars. */
export function newestCandles(
  bars: Bars,
  count: number,
  step: number,
): Candle[] {
  if (!bars) return generateCandles(count, lastTimeFor(step), step);
  return count === 0 ? [] : bars.brent.slice(-count);
}

/** Up to `count` bars right before `first`, or the newest ones without it. */
export function olderCandles(
  bars: Bars,
  first: Candle | undefined,
  count: number,
  step: number,
): Candle[] {
  if (!bars) {
    const last = (first?.time ?? lastTimeFor(step)) - step;
    return generateCandles(count, last, step);
  }
  return bars.brent
    .filter((candle) => !first || candle.time < first.time)
    .slice(-count);
}

/** The bar after `last`: a flat one on the market, because its trades are not known yet. */
export function nextCandle(
  bars: Bars,
  last: Candle | undefined,
  step: number,
): Candle {
  const time = last ? last.time + step : lastTimeFor(step);
  if (!bars) return candleAt(time, step);
  if (!last) return bars.brent[0] ?? candleAt(time, step);
  const { close } = last;
  return { time, open: close, high: close, low: close, close, volume: 0 };
}
