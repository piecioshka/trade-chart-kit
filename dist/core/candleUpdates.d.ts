import type { Candle } from '../types';
import type { CandlesKind } from './types';
/**
 * How new candles relate to the shown ones: the newest bar updated (`tick`), one bar added
 * (`append`), older history loaded in front (`prepend`), or anything else (`reset`).
 */
export declare function candlesKind(previous: readonly Candle[], next: readonly Candle[]): CandlesKind;
