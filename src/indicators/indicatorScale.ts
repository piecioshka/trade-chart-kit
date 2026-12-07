import type { IndicatorOutput } from './types';

/**
 * Price scale of an indicator output: an overlay scale of its own in the pane
 * when the output asks for one, so its values do not squash the others;
 * otherwise undefined, the pane's default scale.
 */
export function indicatorScaleId(
  instanceId: string,
  output: Pick<IndicatorOutput, 'key' | 'ownScale'>,
): string | undefined {
  return output.ownScale ? `indicator:${instanceId}:${output.key}` : undefined;
}

/**
 * Whether an indicator output takes part in fitting its price scale. On the
 * main pane's price scale only the candles do: an indicator line far from the
 * price shows or it does not, it never squeezes the candles. A pane of its own
 * and a scale of its own have nothing else to fit.
 */
export function fitsPriceScale(
  pane: number,
  output: Pick<IndicatorOutput, 'ownScale'>,
): boolean {
  return pane > 0 || output.ownScale === true;
}
