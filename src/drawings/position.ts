import { timeAfter } from '../time/barTime';
import type { Candle } from '../types';
import type { DrawingKind, DrawingPoint } from './model';

/** Bars a new position spans from its entry to its right edge. */
export const POSITION_BARS = 20;
/** Bars the average range is taken over. */
const RANGE_BARS = 14;
/** The stop and the target sit this many average ranges from the entry. */
const STOP_RANGES = 2;
const TARGET_RANGES = 4;
/** Share of the price used as the range when the bars give none. */
const FALLBACK_RANGE = 0.001;

export type PositionKind = 'long' | 'short';

export const isPositionKind = (kind: DrawingKind): kind is PositionKind =>
  kind === 'long' || kind === 'short';

export interface PositionStats {
  reward: number;
  risk: number;
  rewardPercent: number;
  riskPercent: number;
  ratio: number;
}

/** Average high-low range of the last 14 bars (fewer when there are fewer); never 0. */
export function averageRange(
  candles: readonly Candle[],
  price: number,
): number {
  const last = candles.slice(-RANGE_BARS);
  const total = last.reduce((sum, bar) => sum + (bar.high - bar.low), 0);
  const range = last.length > 0 ? total / last.length : 0;
  return range > 0 ? range : Math.abs(price) * FALLBACK_RANGE || FALLBACK_RANGE;
}

/** `[entry, target, stop]` for a click at `at`; `stop.time` is not used. */
export function positionPoints(
  kind: PositionKind,
  at: DrawingPoint,
  range: number,
  barSeconds: number,
  skipWeekends: boolean,
): DrawingPoint[] {
  const side = kind === 'long' ? 1 : -1;
  return [
    at,
    {
      time: timeAfter(at.time, POSITION_BARS, barSeconds, skipWeekends),
      price: at.price + side * TARGET_RANGES * range,
    },
    { time: at.time, price: at.price - side * STOP_RANGES * range },
  ];
}

export function positionStats(points: readonly DrawingPoint[]): PositionStats {
  const [entry, target, stop] = points;
  if (!entry || !target || !stop)
    return { reward: 0, risk: 0, rewardPercent: 0, riskPercent: 0, ratio: 0 };
  const reward = Math.abs(target.price - entry.price);
  const risk = Math.abs(entry.price - stop.price);
  const percent = (value: number) =>
    entry.price === 0 ? 0 : (value / Math.abs(entry.price)) * 100;
  return {
    reward,
    risk,
    rewardPercent: percent(reward),
    riskPercent: percent(risk),
    ratio: risk === 0 ? 0 : reward / risk,
  };
}

/**
 * Points a drawing may have: the target and the stop of a position never cross
 * its entry, and the right edge never passes the left one.
 */
export function constrainPoints(
  kind: DrawingKind,
  points: DrawingPoint[],
): DrawingPoint[] {
  if (!isPositionKind(kind)) return points;
  const [entry, target, stop] = points;
  if (!entry || !target || !stop) return points;
  const pick = kind === 'long' ? Math.max : Math.min;
  const other = kind === 'long' ? Math.min : Math.max;
  return [
    entry,
    {
      time: Math.max(target.time, entry.time),
      price: pick(target.price, entry.price),
    },
    { ...stop, price: other(stop.price, entry.price) },
  ];
}
