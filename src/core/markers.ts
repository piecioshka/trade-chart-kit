import type { SeriesMarker, Time } from 'lightweight-charts';
import { toTime } from '../time/time';
import type { ChartMarker } from './types';

/** Markers for the library's markers plugin, sorted by time as it needs them. */
export function seriesMarkers(
  markers: readonly ChartMarker[],
): SeriesMarker<Time>[] {
  return [...markers]
    .sort((a, b) => a.time - b.time)
    .map((marker) => ({ ...marker, time: toTime(marker.time) }));
}
