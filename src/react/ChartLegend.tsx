import type { CrosshairInfo } from '../core/types';
import type { Candle, ChartTexts } from '../types';
import { formatPercent, formatSigned, formatVolume } from './format';

/** What the legend shows when there is no bar to describe. */
const PLACEHOLDER = '-';

export interface ChartLegendProps {
  info: CrosshairInfo;
  /** The newest bar, shown while the pointer is off the bars. */
  last: Candle | null;
  /** Close of the bar before the shown one; the change is measured against it. */
  previousClose: number | null;
  precision: number;
  texts: ChartTexts['legend'];
  title?: string;
  instrument?: string;
  collapsed: boolean;
  onToggle(): void;
}

interface ValuesProps {
  candle: Candle | null;
  previousClose: number | null;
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

function changeText(
  candle: Candle | null,
  base: number | null,
  precision: number,
): string {
  if (!candle || base === null) return PLACEHOLDER;
  const change = candle.close - base;
  const percent = base ? (change / base) * 100 : 0;
  return `${formatSigned(change, precision)} (${formatPercent(percent)})`;
}

function Values({ candle, previousClose, precision, texts }: ValuesProps) {
  const base = previousClose ?? candle?.open ?? null;
  const up = !candle || base === null || candle.close >= base;
  return (
    <div className="legend__ohlc" data-direction={up ? 'up' : 'down'}>
      <Price label={texts.open} value={candle?.open} digits={precision} />
      <Price label={texts.high} value={candle?.high} digits={precision} />
      <Price label={texts.low} value={candle?.low} digits={precision} />
      <Price label={texts.close} value={candle?.close} digits={precision} />
      <b className="legend__change">{changeText(candle, base, precision)}</b>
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
        <span className="legend__instrument">{props.instrument}</span>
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
            previousClose={props.previousClose}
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
