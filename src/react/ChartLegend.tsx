import type { CrosshairInfo } from '../core/types';
import type { Candle, ChartTexts } from '../types';
import { formatPercent, formatVolume } from './format';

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
}

interface ValuesProps {
  candle: Candle | null;
  precision: number;
  texts: ChartTexts['legend'];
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

function Values({ candle, precision, texts }: ValuesProps) {
  // The change is close against open.
  const change = candle ? candle.close - candle.open : 0;
  const percent = candle?.open ? (change / candle.open) * 100 : 0;
  return (
    <div className="legend__ohlc" data-direction={change >= 0 ? 'up' : 'down'}>
      <Price label={texts.open} value={candle?.open} digits={precision} />
      <Price label={texts.high} value={candle?.high} digits={precision} />
      <Price label={texts.low} value={candle?.low} digits={precision} />
      <Price label={texts.close} value={candle?.close} digits={precision} />
      <b>{candle ? formatPercent(percent) : PLACEHOLDER}</b>
      <span>
        {texts.volume}{' '}
        <b>{candle ? formatVolume(candle.volume) : PLACEHOLDER}</b>
      </span>
    </div>
  );
}

function Title(props: { title?: string; instrument?: string }) {
  if (props.title === undefined && props.instrument === undefined) return null;
  return (
    <div className="legend__title">
      {props.title !== undefined && <strong>{props.title}</strong>}
      {props.instrument !== undefined && (
        <span className="legend__instrument">· {props.instrument}</span>
      )}
    </div>
  );
}

/** Title, OHLC, change and volume of the bar under the pointer. */
export function ChartLegend(props: ChartLegendProps) {
  const { collapsed } = props;
  const label = collapsed ? props.texts.expand : props.texts.collapse;

  return (
    <div className="legend">
      <div className="legend__head">
        <Title title={props.title} instrument={props.instrument} />
        {!collapsed && (
          <Values
            candle={props.info.candle ?? props.last}
            precision={props.precision}
            texts={props.texts}
          />
        )}
        <button
          type="button"
          className="legend__collapse"
          aria-expanded={!collapsed}
          aria-label={label}
          title={label}
          onClick={props.onToggle}
        >
          {collapsed ? '+' : '-'}
        </button>
      </div>
    </div>
  );
}
