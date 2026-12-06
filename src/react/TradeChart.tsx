'use client';

import { useRef, useState } from 'react';
import type {
  ChartExtensions,
  ChartMarker,
  ChartPriceLine,
  CoreFeatures,
  TradeChartEvents,
} from '../core/types';
import type { TradeChartCore } from '../core/TradeChartCore';
import type { ChartPalette } from '../palette';
import {
  DEFAULT_TEXTS,
  type Candle,
  type ChartDisplay,
  type ChartTexts,
  type ChartType,
} from '../types';
import { ChartLegend } from './ChartLegend';
import { useTradeChart } from './useTradeChart';

export interface TradeChartProps extends TradeChartEvents {
  candles: readonly Candle[];
  /** Bar length in seconds. */
  timeframe: number;
  precision: number;
  /** Default `dark`. */
  theme?: 'light' | 'dark' | ChartPalette;
  timeZone?: string;
  chartType?: ChartType;
  display?: Partial<ChartDisplay>;
  texts?: Partial<ChartTexts>;
  features?: Partial<CoreFeatures>;
  markers?: readonly ChartMarker[];
  priceLines?: readonly ChartPriceLine[];
  /** Default shows OHLC, change and volume; `false` hides the legend. */
  legend?: { title?: string; instrument?: string } | false;
  /** Each is called with the extensions after creation and returns its detach. */
  layers?: readonly ((ext: ChartExtensions) => () => void)[];
  onReady?(core: TradeChartCore): void;
  className?: string;
}

/** Index of the bar at `time`, or -1; the bars are sorted by time. */
function indexAt(candles: readonly Candle[], time: number): number {
  let low = 0;
  let high = candles.length - 1;
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    const value = candles[middle]?.time ?? 0;
    if (value === time) return middle;
    if (value < time) low = middle + 1;
    else high = middle - 1;
  }
  return -1;
}

/** The candlestick chart with its legend. The host sets the size through `className`. */
export function TradeChart(props: TradeChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [collapsed, setCollapsed] = useState(false);
  const info = useTradeChart(containerRef, props);
  const { candles, legend } = props;
  const last = candles.at(-1) ?? null;
  const shownIndex = info.candle ? indexAt(candles, info.candle.time) : -1;
  const previous = shownIndex < 0 ? candles.at(-2) : candles[shownIndex - 1];

  return (
    <div
      className={['trade-chart-host', props.className]
        .filter(Boolean)
        .join(' ')}
    >
      <div ref={containerRef} className="trade-chart-host__canvas" />
      {legend !== false && (
        <ChartLegend
          info={info}
          last={last}
          previousClose={previous?.close ?? null}
          precision={props.precision}
          texts={{ ...DEFAULT_TEXTS.legend, ...props.texts?.legend }}
          title={legend?.title}
          instrument={legend?.instrument}
          collapsed={collapsed}
          onToggle={() => setCollapsed((value) => !value)}
        />
      )}
    </div>
  );
}
