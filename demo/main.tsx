import { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import {
  CHART_PALETTES,
  TradeChartCore,
  VERSION,
  type Candle,
  type CrosshairInfo,
} from '../src/index';
import { LAST_TIME, STEP, candleAt, generateCandles, tick } from './data';
import './demo.css';

declare global {
  interface Window {
    /** The mounted core, for the e2e specs (demo only, not in the library). */
    __kit?: TradeChartCore;
    /** The latest `onCrosshair` info, for the e2e specs. */
    __crosshair?: CrosshairInfo;
  }
}

const TIME_ZONES = ['UTC', 'Europe/Warsaw', 'America/New_York', 'Asia/Tokyo'];

function initialCount(): number {
  const value = new URLSearchParams(window.location.search).get('candles');
  const count = value === null ? 500 : Number.parseInt(value, 10);
  return Number.isFinite(count) && count >= 0 ? count : 500;
}

function Demo() {
  const containerRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<TradeChartCore | null>(null);
  const candlesRef = useRef<Candle[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;
    const core = new TradeChartCore(
      container,
      {
        palette: CHART_PALETTES.light,
        timeZone: 'UTC',
        timeframeSeconds: STEP,
        precision: 2,
        features: { watermark: 'DEMO' },
      },
      {
        onCrosshair: (info) => {
          window.__crosshair = info;
        },
      },
    );
    candlesRef.current = generateCandles(initialCount());
    core.setCandles(candlesRef.current);
    coreRef.current = core;
    window.__kit = core;
    return () => {
      window.__kit = undefined;
      coreRef.current = null;
      core.destroy();
    };
  }, []);

  const show = (candles: Candle[]) => {
    candlesRef.current = candles;
    coreRef.current?.setCandles(candles);
  };

  const addBar = () => {
    const last = candlesRef.current.at(-1);
    show([
      ...candlesRef.current,
      candleAt(last ? last.time + STEP : LAST_TIME),
    ]);
  };

  const tickLast = () => {
    const last = candlesRef.current.at(-1);
    if (!last) return;
    show([...candlesRef.current.slice(0, -1), tick(last, 0.05)]);
  };

  const prepend = () => {
    const first = candlesRef.current[0];
    const older = generateCandles(100, (first?.time ?? LAST_TIME) - STEP);
    show([...older, ...candlesRef.current]);
  };

  return (
    <main className="demo">
      <h1>trade-chart-kit demo</h1>
      <p>Version {VERSION}</p>
      <div className="demo__toolbar">
        <button
          type="button"
          onClick={() => coreRef.current?.setPalette(CHART_PALETTES.light)}
        >
          Light
        </button>
        <button
          type="button"
          onClick={() => coreRef.current?.setPalette(CHART_PALETTES.dark)}
        >
          Dark
        </button>
        <button type="button" onClick={addBar}>
          Add bar
        </button>
        <button type="button" onClick={tickLast}>
          Tick
        </button>
        <button type="button" onClick={prepend}>
          Prepend
        </button>
        <label>
          Time zone{' '}
          <select
            defaultValue="UTC"
            onChange={(event) =>
              coreRef.current?.setTimeZone(event.target.value)
            }
          >
            {TIME_ZONES.map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div ref={containerRef} className="demo__chart" />
    </main>
  );
}

const root = document.getElementById('root');

if (root) createRoot(root).render(<Demo />);
