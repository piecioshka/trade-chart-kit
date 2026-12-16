import type { Candle } from '../src/index';

const API_URL = 'https://api.hyperliquid.xyz/info';
const TIMEOUT_MS = 8000;
/** Bars of one request. The API keeps about 5000 per timeframe, 3.5 days of minutes. */
const BARS = 1500;

/** The perpetual contracts on crude oil: the charted one and the compared one. */
export const BRENT = 'xyz:BRENTOIL';
export const WTI = 'xyz:CL';

/** The interval names of the API, by the bar length in seconds. */
export const INTERVALS: Record<number, string> = {
  60: '1m',
  300: '5m',
  900: '15m',
  3600: '1h',
  14400: '4h',
  86400: '1d',
};

/** A bar of the API: the open time in milliseconds, prices and volume as text. */
export interface ApiBar {
  t: number;
  o: string;
  h: string;
  l: string;
  c: string;
  v: string;
}

/** The bars of one timeframe, oldest first. */
export interface MarketBars {
  brent: Candle[];
  wti: Candle[];
}

export const toCandle = (bar: ApiBar): Candle => ({
  time: bar.t / 1000,
  open: Number(bar.o),
  high: Number(bar.h),
  low: Number(bar.l),
  close: Number(bar.c),
  volume: Number(bar.v),
});

async function fetchCandles(
  coin: string,
  step: number,
  endTime: number,
): Promise<Candle[]> {
  const startTime = endTime - BARS * step * 1000;
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'candleSnapshot',
      req: { coin, interval: INTERVALS[step], startTime, endTime },
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Hyperliquid answered ${response.status}`);
  const bars: ApiBar[] = await response.json();
  return bars.map(toCandle);
}

async function fetchUntil(step: number, endTime: number): Promise<MarketBars> {
  const [brent, wti] = await Promise.all([
    fetchCandles(BRENT, step, endTime),
    fetchCandles(WTI, step, endTime),
  ]);
  return { brent, wti };
}

/** Brent and WTI bars of a timeframe from the public Hyperliquid API, which needs no key. */
export async function fetchMarketBars(step: number): Promise<MarketBars> {
  const bars = await fetchUntil(step, Date.now());
  if (bars.brent.length === 0) throw new Error('Hyperliquid has no Brent bars');
  return bars;
}

/** The bars right before `time` (seconds); empty where the history of the API ends. */
export async function fetchOlderBars(
  step: number,
  time: number,
): Promise<MarketBars> {
  const { brent, wti } = await fetchUntil(step, time * 1000 - 1);
  const older = (candle: Candle) => candle.time < time;
  return { brent: brent.filter(older), wti: wti.filter(older) };
}
