import type { SeriesMarker, Time } from 'lightweight-charts';
import type { ChartMarker } from './types';
/** Markers for the library's markers plugin, sorted by time as it needs them. */
export declare function seriesMarkers(markers: readonly ChartMarker[]): SeriesMarker<Time>[];
