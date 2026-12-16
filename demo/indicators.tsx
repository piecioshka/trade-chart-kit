import { useMemo, useState } from 'react';
import type {
  Candle,
  ChartIndicator,
  CompareEntry,
  IndicatorOutput,
  TradeChartLegendOptions,
} from '../src/index';
import { SelectField, Toggle } from './controls';
import type { Bars } from './market';

type VolumeRow = NonNullable<TradeChartLegendOptions['volume']>;

const VOLUME_ROWS: readonly VolumeRow[] = ['off', 'on', 'hidden'];
const LINE_ID = 'moving-line';
const OSCILLATOR_ID = 'oscillator';
const COMPARE_KEY = 'other';
const PERIOD = 14;

/** The average close of the last 20 bars, a line on the price. */
function movingLine(candles: readonly Candle[]): IndicatorOutput[] {
  const length = 20;
  const points = candles.slice(length - 1).map((candle, index) => {
    const span = candles.slice(index, index + length);
    const sum = span.reduce((total, bar) => total + bar.close, 0);
    return { time: candle.time, value: sum / length };
  });
  return [{ key: 'line', color: '#f5a623', kind: 'line', points }];
}

/** Where the close sits in the range of the last bars, 0 to 100, as bars in a pane. */
function oscillator(candles: readonly Candle[]): IndicatorOutput[] {
  const points = candles.slice(PERIOD - 1).map((candle, index) => {
    const span = candles.slice(index, index + PERIOD);
    const high = Math.max(...span.map((bar) => bar.high));
    const low = Math.min(...span.map((bar) => bar.low));
    const value =
      high === low ? 50 : ((candle.close - low) / (high - low)) * 100;
    return {
      time: candle.time,
      value,
      color: value >= 50 ? '#089981' : '#f23645',
    };
  });
  return [{ key: 'bars', color: '#2962ff', kind: 'histogram', points }];
}

/** The demo's bars with a slow swing on top, standing in for another instrument. */
function otherInstrument(candles: readonly Candle[]): Candle[] {
  return candles.map((candle) => {
    const factor = 1 + 0.02 * Math.sin(candle.time / 20000);
    return {
      ...candle,
      open: candle.open * factor,
      high: candle.high * factor,
      low: candle.low * factor,
      close: candle.close * factor,
    };
  });
}

/** The fake indicators that are on, each hidden or not. */
function demoIndicators(
  line: boolean,
  bars: boolean,
  hidden: readonly string[],
): ChartIndicator[] {
  const list: ChartIndicator[] = [];
  if (line)
    list.push({
      id: LINE_ID,
      placement: 'overlay',
      name: 'Moving line',
      fullName: 'Moving line 20',
      hidden: hidden.includes(LINE_ID),
      compute: movingLine,
    });
  if (bars)
    list.push({
      id: OSCILLATOR_ID,
      placement: 'pane',
      name: 'Oscillator',
      fullName: `Oscillator ${PERIOD}`,
      hidden: hidden.includes(OSCILLATOR_ID),
      levels: [30, 70],
      compute: oscillator,
    });
  return list;
}

/** The compared bars: WTI from the first charted bar on, or a made-up instrument. */
function comparedLine(candles: readonly Candle[], bars: Bars) {
  if (!bars) return { name: 'Other', candles: otherInstrument(candles) };
  const from = candles[0]?.time ?? Number.POSITIVE_INFINITY;
  return {
    name: 'WTI',
    candles: bars.wti.filter((candle) => candle.time >= from),
  };
}

/** The compared instrument, when it is on. */
function demoCompare(
  compared: boolean,
  candles: readonly Candle[],
  bars: Bars,
  hidden: readonly string[],
): CompareEntry[] {
  if (!compared) return [];
  return [
    {
      key: COMPARE_KEY,
      ...comparedLine(candles, bars),
      color: '#9c27b0',
      hidden: hidden.includes(COMPARE_KEY),
    },
  ];
}

/** The legend options of the playground, which the host stores. */
function useLegendOptions() {
  const [volume, setVolume] = useState<VolumeRow>('off');
  const [showValues, setShowValues] = useState(true);
  const [showParams, setShowParams] = useState(true);
  const legend = {
    volume,
    showIndicatorValues: showValues,
    showIndicatorParams: showParams,
  };
  return {
    legend,
    volume,
    setVolume,
    showValues,
    setShowValues,
    showParams,
    setShowParams,
  };
}

/** The fake indicators and the compared line of the playground, and what the legend reports. */
export function useIndicators(candles: readonly Candle[], marketBars: Bars) {
  const [line, setLine] = useState(false);
  const [bars, setBars] = useState(false);
  const [compared, setCompared] = useState(false);
  const [hidden, setHidden] = useState<readonly string[]>([]);
  const options = useLegendOptions();
  const { volume, setVolume } = options;
  const [editing, setEditing] = useState<string | null>(null);
  const [change, setChange] = useState<number | null>(null);
  const toggleHidden = (id: string) =>
    setHidden((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  const indicators = useMemo(
    () => demoIndicators(line, bars, hidden),
    [line, bars, hidden],
  );
  const compare = useMemo(
    () => demoCompare(compared, candles, marketBars, hidden),
    [compared, candles, marketBars, hidden],
  );
  const handlers = {
    onIndicatorToggle: toggleHidden,
    onIndicatorEdit: (id: string) => setEditing(id),
    onIndicatorRemove: (id: string) =>
      id === LINE_ID ? setLine(false) : setBars(false),
    onVolumeToggle: () => setVolume(volume === 'hidden' ? 'on' : 'hidden'),
    onVolumeEdit: () => setEditing('volume'),
    onVolumeRemove: () => setVolume('off'),
    onCompareToggle: toggleHidden,
    onCompareRemove: () => setCompared(false),
    onCompareChange: (changes: Record<string, number>) =>
      setChange(changes[COMPARE_KEY] ?? null),
  };
  const controls = {
    line,
    setLine,
    bars,
    setBars,
    compared,
    setCompared,
    ...options,
    editing,
    change,
  };
  return { indicators, compare, legend: options.legend, handlers, controls };
}

export function IndicatorsGroup({
  controls,
}: {
  controls: ReturnType<typeof useIndicators>['controls'];
}) {
  return (
    <fieldset className="group">
      <legend className="group__title">Indicators and compare</legend>
      <Toggle
        label="Moving line"
        checked={controls.line}
        onChange={controls.setLine}
      />
      <Toggle
        label="Oscillator"
        checked={controls.bars}
        onChange={controls.setBars}
      />
      <Toggle
        label="Compared line"
        checked={controls.compared}
        onChange={controls.setCompared}
      />
      <SelectField
        label="Legend row of volume"
        value={controls.volume}
        options={VOLUME_ROWS}
        onChange={(value) => controls.setVolume(value)}
      />
      <Toggle
        label="Values in rows"
        checked={controls.showValues}
        onChange={controls.setShowValues}
      />
      <Toggle
        label="Parameters in names"
        checked={controls.showParams}
        onChange={controls.setShowParams}
      />
      <p className="indicators-status" aria-live="polite">
        <span>Edit: {controls.editing ?? 'none'}</span>
        <span>
          Compare change:{' '}
          {controls.change === null ? 'none' : `${controls.change.toFixed(2)}%`}
        </span>
      </p>
    </fieldset>
  );
}
