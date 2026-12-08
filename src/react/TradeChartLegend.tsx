import type { ReactNode } from 'react';
import type { CompareEntry } from '../compare/types';
import type { CrosshairInfo } from '../core/types';
import type { ChartIndicator } from '../indicators/types';
import type { Candle, ChartTexts } from '../types';
import { ChartLegend } from './ChartLegend';
import { LegendRow } from './LegendRow';

/** What the chart's own legend shows; the host stores the options. */
export interface TradeChartLegendOptions {
  title?: string;
  instrument?: string;
  /** Values of the indicators and the volume in their rows; default true. */
  showIndicatorValues?: boolean;
  /** Names with their parameters; default true. */
  showIndicatorParams?: boolean;
  /** The volume row: none, shown, or listed with its bars hidden; default `off`. */
  volume?: 'off' | 'on' | 'hidden';
  /** The values and the indicator list folded; without it the chart keeps its own state. */
  collapsed?: boolean;
  /**
   * A node for the bar the legend shows, rendered after the values row; called with the time of
   * the bar the legend shows (under the pointer, else the newest); null only without bars.
   */
  extra?: (time: number | null) => ReactNode;
}

/** What a legend row reports back to the host. */
export interface LegendRowEvents {
  onIndicatorToggle?(id: string): void;
  onIndicatorEdit?(id: string): void;
  onIndicatorRemove?(id: string): void;
  onVolumeToggle?(): void;
  onVolumeEdit?(): void;
  onVolumeRemove?(): void;
  onCompareToggle?(key: string): void;
  onCompareRemove?(key: string): void;
}

interface TradeChartLegendProps extends LegendRowEvents {
  options: TradeChartLegendOptions;
  info: CrosshairInfo;
  last: Candle | null;
  precision: number;
  texts: ChartTexts['legend'];
  indicators: readonly ChartIndicator[];
  compare: readonly CompareEntry[];
  compareChanges: Record<string, number>;
  collapsed: boolean;
  onCollapse(): void;
  /** The volume value and the volume row; false while the chart draws no volume. */
  volumeValue: boolean;
}

/** The volume row's state: `off` while the chart draws no volume, else the option. */
function volumeRow(props: TradeChartLegendProps) {
  return props.volumeValue ? (props.options.volume ?? 'off') : 'off';
}

/** Calls the handler with the argument, or gives nothing without a handler. */
function bind<T>(handler: ((arg: T) => void) | undefined, value: T) {
  return handler && (() => handler(value));
}

function CompareRows(props: TradeChartLegendProps) {
  if (props.compare.length === 0) return null;
  return (
    <ul className="trade-chart-legend__indicators trade-chart-legend__compares">
      {props.compare.map((entry) => (
        <LegendRow
          key={entry.key}
          variant="compare"
          name={entry.name}
          fullName={entry.name}
          showParams
          showValues
          hidden={entry.hidden === true}
          color={entry.color}
          change={props.compareChanges[entry.key]}
          texts={props.texts}
          removeTitle={props.texts.remove}
          onToggle={() => props.onCompareToggle?.(entry.key)}
          onRemove={() => props.onCompareRemove?.(entry.key)}
        />
      ))}
    </ul>
  );
}

function IndicatorRows(props: TradeChartLegendProps) {
  const { options, texts } = props;
  const showValues = options.showIndicatorValues ?? true;
  const showParams = options.showIndicatorParams ?? true;
  const volume = volumeRow(props);
  const bar = props.info.candle ?? props.last;
  return (
    <ul className="trade-chart-legend__indicators">
      {volume !== 'off' && (
        <LegendRow
          variant="volume"
          name={texts.volume}
          fullName={texts.volume}
          showParams
          values={bar ? [bar.volume] : undefined}
          showValues={showValues}
          hidden={volume === 'hidden'}
          texts={texts}
          settingsTitle={texts.settings}
          removeTitle={texts.remove}
          onToggle={() => props.onVolumeToggle?.()}
          onEdit={props.onVolumeEdit}
          onRemove={() => props.onVolumeRemove?.()}
        />
      )}
      {props.indicators.map((indicator) => (
        <LegendRow
          key={indicator.id}
          name={indicator.name}
          fullName={indicator.fullName}
          showParams={showParams}
          values={props.info.indicatorValues[indicator.id]}
          valueText={indicator.valueText}
          showValues={showValues}
          hidden={indicator.hidden === true}
          // Pane values are compact, overlay values are prices.
          precision={
            indicator.placement === 'overlay' ? props.precision : undefined
          }
          texts={texts}
          settingsTitle={texts.settings}
          removeTitle={texts.remove}
          onToggle={() => props.onIndicatorToggle?.(indicator.id)}
          onEdit={bind(props.onIndicatorEdit, indicator.id)}
          onRemove={() => props.onIndicatorRemove?.(indicator.id)}
        />
      ))}
    </ul>
  );
}

/** The legend of `<TradeChart>`: the bar's values, the compared lines and the indicators. */
export function TradeChartLegend(props: TradeChartLegendProps) {
  const volume = volumeRow(props);
  const count = props.indicators.length + (volume === 'off' ? 0 : 1);
  return (
    <ChartLegend
      info={props.info}
      last={props.last}
      precision={props.precision}
      texts={props.texts}
      title={props.options.title}
      instrument={props.options.instrument}
      collapsed={props.collapsed}
      onToggle={props.onCollapse}
      compareRows={<CompareRows {...props} />}
      rows={count > 0 ? <IndicatorRows {...props} /> : undefined}
      rowCount={count}
      parts={{ volume: props.volumeValue }}
      extra={props.options.extra?.(
        (props.info.candle ?? props.last)?.time ?? null,
      )}
    />
  );
}
