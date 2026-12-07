import { useEffect, useRef, useState, type RefObject } from 'react';
import { TradeChartCore } from '../core/TradeChartCore';
import type { ChartMarker, ChartPriceLine, CrosshairInfo } from '../core/types';
import type { CompareEntry } from '../compare/types';
import type { ChartDrawing } from '../drawings/model';
import type { FootprintBar } from '../footprint/types';
import type { ChartIndicator } from '../indicators/types';
import { CHART_PALETTES } from '../palette';
import type { ChartAlert } from '../types';
import type { TradeChartProps } from './TradeChart';
import { useStableList } from './useStableList';

const EMPTY_INFO: CrosshairInfo = {
  candle: null,
  time: null,
  indicatorValues: {},
};
/** One empty list for every render, so a missing prop is always the same array. */
const NO_ALERTS: readonly ChartAlert[] = Object.freeze([]);
const NO_DRAWINGS: readonly ChartDrawing[] = Object.freeze([]);
const NO_MARKERS: readonly ChartMarker[] = Object.freeze([]);
const NO_PRICE_LINES: readonly ChartPriceLine[] = Object.freeze([]);
const NO_INDICATORS: readonly ChartIndicator[] = Object.freeze([]);
const NO_COMPARE: readonly CompareEntry[] = Object.freeze([]);
const NO_FOOTPRINT: readonly FootprintBar[] = Object.freeze([]);
const NO_CHANGES: Record<string, number> = Object.freeze({});

function paletteOf(theme: TradeChartProps['theme']) {
  if (theme === undefined || theme === 'dark') return CHART_PALETTES.dark;
  return theme === 'light' ? CHART_PALETTES.light : theme;
}

/**
 * Owns the core of one chart: creates it in an effect, destroys it on cleanup (safe under
 * StrictMode) and pushes each prop through its setter, so a theme or zone change never rebuilds.
 */
export function useTradeChart(
  containerRef: RefObject<HTMLDivElement | null>,
  props: TradeChartProps,
): CrosshairInfo {
  return useTradeChartState(containerRef, props).info;
}

/** What the React chart reads back from its core. */
export interface TradeChartState {
  info: CrosshairInfo;
  /** The core while it lives, else null. */
  core: TradeChartCore | null;
  /** The last change of each compared line, from `onCompareChange`. */
  compareChanges: Record<string, number>;
}

/** `useTradeChart` with the core and the compared lines' changes, for the chart's own legend. */
export function useTradeChartState(
  containerRef: RefObject<HTMLDivElement | null>,
  props: TradeChartProps,
): TradeChartState {
  const [info, setInfo] = useState<CrosshairInfo>(EMPTY_INFO);
  const [compareChanges, setCompareChanges] =
    useState<Record<string, number>>(NO_CHANGES);
  const [core, setCore] = useState<TradeChartCore | null>(null);
  // Handlers and layers are read when used, so a new function never rebuilds the chart.
  const latest = useRef(props);
  latest.current = props;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;
    const first = latest.current;
    const created = new TradeChartCore(
      container,
      {
        palette: paletteOf(first.theme),
        display: first.display,
        texts: first.texts,
        timeZone: first.timeZone,
        timeframeSeconds: first.timeframe,
        precision: first.precision,
        chartType: first.chartType,
        features: first.features,
      },
      {
        onCrosshair: (next) => {
          setInfo(next);
          latest.current.onCrosshair?.(next);
        },
        onCrosshairTime: (time) => latest.current.onCrosshairTime?.(time),
        onNeedMore: () => latest.current.onNeedMore?.(),
        onLatestVisible: (visible) => latest.current.onLatestVisible?.(visible),
        onAutoScaleChange: (auto) => latest.current.onAutoScaleChange?.(auto),
        onAlertPlus: (at) => latest.current.onAlertPlus?.(at),
        onAlertRemove: (id) => latest.current.onAlertRemove?.(id),
        onAlertMove: (id, price) => latest.current.onAlertMove?.(id, price),
        onAlertSelect: (id) => latest.current.onAlertSelect?.(id),
        onAlertEdit: (id) => latest.current.onAlertEdit?.(id),
        onAlertAdd: (price) => latest.current.onAlertAdd?.(price),
        onDrawingAdd: (kind, points, bars) =>
          latest.current.onDrawingAdd?.(kind, points, bars),
        onDrawingSelect: (id) => latest.current.onDrawingSelect?.(id),
        onDrawingEdit: (id) => latest.current.onDrawingEdit?.(id),
        onDrawingMove: (id, points) =>
          latest.current.onDrawingMove?.(id, points),
        onPendingChange: (count) => latest.current.onPendingChange?.(count),
        onIndicatorsUpdate: (kind) => latest.current.onIndicatorsUpdate?.(kind),
        onIndicatorEdit: (id) => latest.current.onIndicatorEdit?.(id),
        onCompareChange: (changes) => {
          setCompareChanges(changes);
          latest.current.onCompareChange?.(changes);
        },
        alertLabel: first.alertLabel
          ? (alert) => latest.current.alertLabel?.(alert) ?? ''
          : undefined,
      },
    );
    const detaches = (first.layers ?? []).map((layer) =>
      layer(created.extensions),
    );
    setCore(created);
    first.onReady?.(created);
    return () => {
      detaches.forEach((detach) => detach());
      setCore(null);
      created.destroy();
    };
  }, [containerRef]);

  useCoreProps(core, props);

  return { info, core, compareChanges };
}

/** Pushes each prop through its own setter, so only what changed is redone. */
function useCoreProps(core: TradeChartCore | null, props: TradeChartProps) {
  useEffect(
    () => core?.setPalette(paletteOf(props.theme)),
    [core, props.theme],
  );
  useEffect(() => {
    if (props.timeZone !== undefined) core?.setTimeZone(props.timeZone);
  }, [core, props.timeZone]);
  useEffect(() => core?.setTimeframe(props.timeframe), [core, props.timeframe]);
  useEffect(() => core?.setPrecision(props.precision), [core, props.precision]);
  useEffect(() => {
    if (props.chartType !== undefined) core?.setChartType(props.chartType);
  }, [core, props.chartType]);
  useEffect(() => {
    if (props.display) core?.setDisplay(props.display);
  }, [core, props.display]);
  useEffect(() => {
    if (props.texts) core?.setTexts(props.texts);
  }, [core, props.texts]);
  useEffect(() => {
    if (props.features) core?.setFeatures(props.features);
  }, [core, props.features]);
  useEffect(
    () => core?.setMarkers(props.markers ?? NO_MARKERS),
    [core, props.markers],
  );
  useEffect(
    () => core?.setPriceLines(props.priceLines ?? NO_PRICE_LINES),
    [core, props.priceLines],
  );
  useAlertProps(core, props);
  useDrawingProps(core, props);
  useIndicatorProps(core, props);
  useEffect(
    () => core?.setPriceVisible(props.priceVisible ?? true),
    [core, props.priceVisible],
  );
  useEffect(() => core?.setCandles(props.candles), [core, props.candles]);
}

/** The drawing props: the list, the selection and the tool. */
function useDrawingProps(core: TradeChartCore | null, props: TradeChartProps) {
  useEffect(
    () => core?.setDrawings(props.drawings ?? NO_DRAWINGS),
    [core, props.drawings],
  );
  useEffect(
    () => core?.setSelectedDrawing(props.selectedDrawingId ?? null),
    [core, props.selectedDrawingId],
  );
  useEffect(() => core?.setTool(props.tool ?? 'cursor'), [core, props.tool]);
}

/** The indicators, the compared lines and the footprint bars. */
function useIndicatorProps(
  core: TradeChartCore | null,
  props: TradeChartProps,
) {
  // Each call rebuilds and fires events, so only other items pass the list on again.
  const indicators = useStableList(props.indicators ?? NO_INDICATORS);
  const compare = useStableList(props.compare ?? NO_COMPARE);
  useEffect(() => core?.setIndicators(indicators), [core, indicators]);
  useEffect(() => core?.setCompare(compare), [core, compare]);
  // A new list of the same bars (the host adds a trade to one) draws again; the same bars do not.
  const footprint = useStableList(props.footprint ?? NO_FOOTPRINT);
  useEffect(() => core?.setFootprint(footprint), [core, footprint]);
}

/** The price alerts and the selected one. */
function useAlertProps(core: TradeChartCore | null, props: TradeChartProps) {
  useEffect(
    () => core?.setAlerts(props.alerts ?? NO_ALERTS),
    [core, props.alerts],
  );
  useEffect(
    () => core?.setSelectedAlert(props.selectedAlertId ?? null),
    [core, props.selectedAlertId],
  );
}
