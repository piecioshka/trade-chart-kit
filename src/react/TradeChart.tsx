'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  DEFAULT_FEATURES,
  type ChartExtensions,
  type ChartMarker,
  type ChartPriceLine,
  type CoreFeatures,
  type TradeChartEvents,
} from '../core/types';
import type { CompareEntry } from '../compare/types';
import type { TradeChartCore } from '../core/TradeChartCore';
import type { FootprintBar } from '../footprint/types';
import type { ChartIndicator } from '../indicators/types';
import type { Tool } from '../drawings/drawingTools';
import type { ChartDrawing } from '../drawings/model';
import type { ChartPalette } from '../palette';
import {
  DEFAULT_TEXTS,
  type Candle,
  type ChartAlert,
  type ChartDisplay,
  type ChartTexts,
  type ChartType,
} from '../types';
import { PaneHeader } from './PaneHeader';
import {
  TradeChartLegend,
  type LegendRowEvents,
  type TradeChartLegendOptions,
} from './TradeChartLegend';
import { usePaneBoxes } from './usePaneBoxes';
import { useStableList } from './useStableList';
import { useTradeChartState } from './useTradeChart';

export interface TradeChartProps extends TradeChartEvents, LegendRowEvents {
  candles: readonly Candle[];
  /** Bar length in seconds. */
  timeframe: number;
  precision: number;
  /** Default `dark`. */
  theme?: 'light' | 'dark' | ChartPalette;
  /** IANA name; default the zone of the browser. Daily and longer bars are labeled in UTC, which assumes each bar's time falls within its own UTC day; a source that stamps daily bars at local midnight east of UTC shows every date one day early. */
  timeZone?: string;
  chartType?: ChartType;
  display?: Partial<ChartDisplay>;
  texts?: Partial<ChartTexts>;
  features?: Partial<CoreFeatures>;
  markers?: readonly ChartMarker[];
  priceLines?: readonly ChartPriceLine[];
  /** Price alerts to draw; shown when `features.priceAlerts` is on. */
  alerts?: readonly ChartAlert[];
  /** The alert drawn as selected; the host stores what `onAlertSelect` reports. */
  selectedAlertId?: string | null;
  /** Drawings to draw; shown and edited when `features.drawings` is on. */
  drawings?: readonly ChartDrawing[];
  /** The drawing with its handles; the host stores what `onDrawingSelect` reports. */
  selectedDrawingId?: string | null;
  /** What a click on the chart does; default `cursor`. A change drops the points placed so far. */
  tool?: Tool;
  /** False hides the price, as the legend's eye button does; default true. */
  priceVisible?: boolean;
  /**
   * Indicators to draw when `features.indicators` is on, hidden ones included: each gets a
   * legend row, a visible pane indicator also a header in its pane.
   */
  indicators?: readonly ChartIndicator[];
  /** Instruments drawn as lines when `features.compare` is on, each with a legend row. */
  compare?: readonly CompareEntry[];
  /**
   * Live bars of the volume footprint, newest last, drawn when `features.footprint` is on and
   * `chartType` is `footprint`. Pass the same bar objects again for bars that got no trades.
   */
  footprint?: readonly FootprintBar[];
  /** Default shows OHLC, change and volume; `false` hides the legend. */
  legend?: TradeChartLegendOptions | false;
  /** The legend's fold button; with `legend.collapsed` the host keeps the state. */
  onLegendCollapse?(collapsed: boolean): void;
  /** Each is called with the extensions after creation and returns its detach. */
  layers?: readonly ((ext: ChartExtensions) => () => void)[];
  /**
   * The core, once created: for what is not a prop, such as `finishPending`, `cancelPending`,
   * `cancelInteraction`, `clearMeasure`, `drawAtPointer` and `drawingAt`.
   */
  onReady?(core: TradeChartCore): void;
  /** Names the chart for screen readers: the canvases get hidden and the holder a `group` role. */
  ariaLabel?: string;
  /** The id of the host's own text summary of the chart, used with `ariaLabel`. */
  ariaDescribedBy?: string;
  className?: string;
}

const NO_INDICATORS: readonly ChartIndicator[] = Object.freeze([]);
const NO_COMPARE: readonly CompareEntry[] = Object.freeze([]);

/** The visible indicators with a pane of their own. */
function inOwnPanes(indicators: readonly ChartIndicator[]) {
  return indicators.filter(
    (indicator) => !indicator.hidden && indicator.placement === 'pane',
  );
}

/** The headers of the visible pane indicators, in their panes. */
function PaneHeads(props: {
  props: TradeChartProps;
  indicators: readonly ChartIndicator[];
  tops: number;
  hovered: number | null;
  texts: ChartTexts['legend'];
}) {
  const { props: chart, texts } = props;
  const showParams =
    chart.legend !== false && (chart.legend?.showIndicatorParams ?? true);
  return props.indicators
    .slice(0, props.tops)
    .map((indicator, index) => (
      <PaneHeader
        key={indicator.id}
        pane={index}
        hovered={props.hovered === index}
        name={indicator.name}
        fullName={indicator.fullName}
        showParams={showParams}
        showValues={false}
        hidden={false}
        texts={texts}
        settingsTitle={texts.settings}
        removeTitle={texts.remove}
        onToggle={() => chart.onIndicatorToggle?.(indicator.id)}
        onEdit={
          chart.onIndicatorEdit && (() => chart.onIndicatorEdit?.(indicator.id))
        }
        onRemove={() => chart.onIndicatorRemove?.(indicator.id)}
      />
    ));
}

/** The group role and names of the canvas holder; none without `ariaLabel`. */
function labelProps(props: TradeChartProps) {
  if (props.ariaLabel === undefined) return {};
  return {
    role: 'group',
    'aria-label': props.ariaLabel,
    'aria-describedby': props.ariaDescribedBy,
  };
}

/**
 * Hides the canvases from assistive technology, those added later too; no-op without a label.
 * Once the label goes or the chart unmounts, each canvas gets back the `aria-hidden` it had
 * before (none for most). A change the host makes to a canvas's `aria-hidden` while the label
 * is on is not tracked: the value from before the label wins on cleanup.
 */
function useHiddenCanvases(
  ref: RefObject<HTMLElement | null>,
  labeled: boolean,
) {
  useEffect(() => {
    const box = ref.current;
    if (!labeled || !box) return undefined;
    const before = new WeakMap<HTMLCanvasElement, string | null>();
    const canvases = () => box.querySelectorAll('canvas');
    const hide = () =>
      canvases().forEach((canvas) => {
        if (!before.has(canvas))
          before.set(canvas, canvas.getAttribute('aria-hidden'));
        canvas.setAttribute('aria-hidden', 'true');
      });
    hide();
    const observer = new MutationObserver(hide);
    observer.observe(box, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      canvases().forEach((canvas) => {
        if (!before.has(canvas)) return;
        const value = before.get(canvas);
        if (value === null || value === undefined)
          canvas.removeAttribute('aria-hidden');
        else canvas.setAttribute('aria-hidden', value);
      });
    };
  }, [ref, labeled]);
}

/** The candlestick chart with its legend. The host sets the size through `className`. */
export function TradeChart(props: TradeChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ownCollapsed, setOwnCollapsed] = useState(false);
  const { info, core, compareChanges } = useTradeChartState(
    containerRef,
    props,
  );
  const { candles, legend } = props;
  useHiddenCanvases(containerRef, props.ariaLabel !== undefined);
  const indicators = useStableList(props.indicators ?? NO_INDICATORS);
  // The chart draws panes only while the feature is on, so only then do they get headers.
  const features = { ...DEFAULT_FEATURES, ...props.features };
  const inPanes = features.indicators ? inOwnPanes(indicators) : NO_INDICATORS;
  const panes = usePaneBoxes(core, containerRef, indicators, inPanes.length);
  const texts = { ...DEFAULT_TEXTS.legend, ...props.texts?.legend };
  const collapsed = (legend && legend.collapsed) ?? ownCollapsed;
  const toggleCollapsed = () => {
    setOwnCollapsed(!collapsed);
    props.onLegendCollapse?.(!collapsed);
  };

  return (
    <div
      className={['trade-chart-host', props.className]
        .filter(Boolean)
        .join(' ')}
      data-chart-id={panes.chartId}
      onMouseMove={(event) => panes.onPointer(event.clientY)}
      onMouseLeave={() => panes.onPointer(null)}
    >
      <div
        ref={containerRef}
        className="trade-chart-host__canvas"
        {...labelProps(props)}
      />
      {legend !== false && (
        <TradeChartLegend
          {...props}
          options={legend ?? {}}
          info={info}
          last={candles.at(-1) ?? null}
          precision={props.precision}
          texts={texts}
          indicators={indicators}
          compare={props.compare ?? NO_COMPARE}
          compareChanges={compareChanges}
          collapsed={collapsed}
          onCollapse={toggleCollapsed}
          volumeValue={features.volume}
        />
      )}
      <PaneHeads
        props={props}
        indicators={inPanes}
        tops={panes.boxes.length}
        hovered={panes.hovered}
        texts={texts}
      />
    </div>
  );
}
