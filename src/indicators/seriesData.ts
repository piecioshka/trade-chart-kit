import type {
  HistogramData,
  LineData,
  Time,
  WhitespaceData,
} from 'lightweight-charts';
import { colorWithOpacity } from '../palette';
import { toTime } from '../time/time';
import type { IndicatorOutput } from './types';

/** A set opacity applies to every line and bar of the indicator. */
export function tintOf(opacity: number | undefined): (color: string) => string {
  return (color) =>
    opacity === undefined || opacity === 100
      ? color
      : colorWithOpacity(color, opacity);
}

type SeriesPoint = LineData<Time> | HistogramData<Time> | WhitespaceData<Time>;

/** A line that breaks: a bar with no value is whitespace. */
function gappedLine(
  output: IndicatorOutput,
  gapTimes: readonly number[],
): SeriesPoint[] {
  const values = new Map(output.points.map((p) => [p.time, p.value]));
  return gapTimes.map((time) => {
    const value = values.get(time);
    return value === undefined
      ? { time: toTime(time) }
      : { time: toTime(time), value };
  });
}

/**
 * Series data of an output; histogram bars keep their own tinted colors. `gapTimes` (the bar
 * times) makes a line break on the bars it has no value for.
 */
export function seriesData(
  output: IndicatorOutput,
  tint: (color: string) => string,
  gapTimes?: readonly number[],
): SeriesPoint[] {
  if (output.kind === 'histogram')
    return output.points.map((point) => ({
      ...point,
      color: point.color ? tint(point.color) : undefined,
      time: toTime(point.time),
    }));
  if (gapTimes) return gappedLine(output, gapTimes);
  return output.points.map((point) => ({
    time: toTime(point.time),
    value: point.value,
  }));
}
