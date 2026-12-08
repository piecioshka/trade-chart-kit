import type { ReactNode } from 'react';
import type { CrosshairInfo } from '../core/types';
import type { Candle, ChartTexts } from '../types';
import { formatPercent, formatVolume } from '../math/format';

/** What the legend shows when there is no bar to describe. */
const PLACEHOLDER = '-';

export interface ChartLegendProps {
  info: CrosshairInfo;
  /** The newest bar, shown while the pointer is off the bars. */
  last: Candle | null;
  precision: number;
  texts: ChartTexts['legend'];
  title?: string;
  instrument?: string;
  collapsed: boolean;
  onToggle(): void;
  /** The list of compared lines, shown even while collapsed. */
  compareRows?: ReactNode;
  /** The list of indicators and volume, hidden while collapsed. */
  rows?: ReactNode;
  /** How many entries `rows` has, shown on the expand button while collapsed. */
  rowCount?: number;
  /** Shown after the values row while the legend is expanded. */
  extra?: ReactNode;
  /** Which parts of the values row show; default all. */
  parts?: LegendParts;
}

/** Which parts of the values row show, like the usual legend settings. */
export interface LegendParts {
  /** Open, high, low and close; default true. */
  ohlc?: boolean;
  /** Change of the bar, close against open; default true. */
  change?: boolean;
  /** Volume; default true. */
  volume?: boolean;
}

export interface LegendValuesProps {
  /** The bar to describe; null renders nothing. */
  candle: Candle | null;
  precision: number;
  texts: ChartTexts['legend'];
  parts?: LegendParts;
}

interface RowProps extends Omit<LegendValuesProps, 'parts'> {
  parts: Required<LegendParts>;
}

function Price(props: {
  label: string;
  value: number | undefined;
  digits: number;
}) {
  const text =
    props.value === undefined ? PLACEHOLDER : props.value.toFixed(props.digits);
  return (
    <span>
      {props.label} <b>{text}</b>
    </span>
  );
}

/** The `.trade-chart-legend__ohlc` row; without a bar every value is a placeholder. */
function ValuesRow({ candle, precision, texts, parts }: RowProps) {
  // The change is close against open.
  const change = candle ? candle.close - candle.open : 0;
  const percent = candle?.open ? (change / candle.open) * 100 : 0;
  return (
    <div
      className="trade-chart-legend__ohlc"
      data-direction={change >= 0 ? 'up' : 'down'}
    >
      {parts.ohlc && (
        <>
          <Price label={texts.open} value={candle?.open} digits={precision} />
          <Price label={texts.high} value={candle?.high} digits={precision} />
          <Price label={texts.low} value={candle?.low} digits={precision} />
          <Price label={texts.close} value={candle?.close} digits={precision} />
        </>
      )}
      {parts.change && <b>{candle ? formatPercent(percent) : PLACEHOLDER}</b>}
      {parts.volume && (
        <span>
          {texts.volume}{' '}
          <b>{candle ? formatVolume(candle.volume) : PLACEHOLDER}</b>
        </span>
      )}
    </div>
  );
}

const ALL_PARTS: Required<LegendParts> = {
  ohlc: true,
  change: true,
  volume: true,
};

/**
 * OHLC, change and volume of a bar with the package's markup and class names, for a host
 * that builds its own legend around it. Renders nothing without a bar or with every part off.
 */
export function LegendValues(props: LegendValuesProps) {
  const parts = { ...ALL_PARTS, ...props.parts };
  if (!props.candle || !(parts.ohlc || parts.change || parts.volume))
    return null;
  return (
    <ValuesRow
      candle={props.candle}
      precision={props.precision}
      texts={props.texts}
      parts={parts}
    />
  );
}

function Title(props: { title?: string; instrument?: string }) {
  if (props.title === undefined && props.instrument === undefined) return null;
  return (
    <div className="trade-chart-legend__title">
      {props.title !== undefined && <strong>{props.title}</strong>}
      {props.instrument !== undefined && (
        <span className="trade-chart-legend__instrument">
          · {props.instrument}
        </span>
      )}
    </div>
  );
}

/** The host's node after the values; nothing for `undefined`, `null`, `''` or a boolean. */
function Extra(props: { children: ReactNode }) {
  const { children } = props;
  if (children === undefined || children === null || children === '') {
    return null;
  }
  if (typeof children === 'boolean') return null;
  return <div className="trade-chart-legend__extra">{children}</div>;
}

/**
 * Title, OHLC, change and volume of the bar under the pointer, and the lists of compared lines
 * and indicators under them.
 */
export function ChartLegend(props: ChartLegendProps) {
  const { collapsed } = props;
  const count = props.rowCount ?? 0;
  const expand =
    count > 0 ? `${props.texts.expand} (${count})` : props.texts.expand;
  const label = collapsed ? expand : props.texts.collapse;

  return (
    <div className="trade-chart-legend">
      <div className="trade-chart-legend__head">
        <Title title={props.title} instrument={props.instrument} />
        {!collapsed && (
          <ValuesRow
            candle={props.info.candle ?? props.last}
            precision={props.precision}
            texts={props.texts}
            parts={{ ...ALL_PARTS, ...props.parts }}
          />
        )}
        {!collapsed && <Extra>{props.extra}</Extra>}
        <button
          type="button"
          className="trade-chart-legend__collapse"
          aria-expanded={!collapsed}
          aria-label={label}
          title={label}
          onClick={props.onToggle}
        >
          {collapsed ? '+' : '-'}
        </button>
      </div>
      {props.compareRows}
      {!collapsed && props.rows}
    </div>
  );
}
