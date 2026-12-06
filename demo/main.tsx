import { StrictMode, useCallback, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  TradeChart,
  type TradeChartCore,
  VERSION,
  type Candle,
  type CrosshairInfo,
} from '../src/index';
// The demo stands in for a consumer, which imports the stylesheet itself.
import '../src/styles.css';
import { LAST_TIME, STEP, candleAt, generateCandles, tick } from './data';
import './demo.css';

declare global {
  interface Window {
    /** The mounted core, for the e2e specs (demo only, not in the library). */
    __kit?: TradeChartCore;
    /** The latest `onCrosshair` info, for the e2e specs. */
    __crosshair?: CrosshairInfo;
    /** Counts of the demo layer's attach and detach calls, for the e2e specs. */
    __layerAttached?: number;
    __layerDetached?: number;
  }
}

/** Module level, so it never re-applies its setter. */
const FEATURES = { watermark: 'DEMO' };

const TIME_ZONES = ['UTC', 'Europe/Warsaw', 'America/New_York', 'Asia/Tokyo'];

function initialCount(): number {
  const value = new URLSearchParams(window.location.search).get('candles');
  const count = value === null ? 500 : Number.parseInt(value, 10);
  return Number.isFinite(count) && count >= 0 ? count : 500;
}

function Demo() {
  const [candles, setCandles] = useState<Candle[]>(() =>
    generateCandles(initialCount()),
  );
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [timeZone, setTimeZone] = useState('UTC');
  const [mounted, setMounted] = useState(true);
  const [priceVisible, setPriceVisible] = useState(true);
  const candlesRef = useRef<Candle[]>(candles);
  candlesRef.current = candles;
  const layers = useMemo(
    () => [
      () => {
        window.__layerAttached = (window.__layerAttached ?? 0) + 1;
        return () => {
          window.__layerDetached = (window.__layerDetached ?? 0) + 1;
        };
      },
    ],
    [],
  );
  const onCrosshair = useCallback((info: CrosshairInfo) => {
    window.__crosshair = info;
  }, []);
  const onReady = useCallback((core: TradeChartCore) => {
    window.__kit = core;
  }, []);

  const show = (next: Candle[]) => {
    candlesRef.current = next;
    setCandles(next);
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
        <button type="button" onClick={() => setTheme('light')}>
          Light
        </button>
        <button type="button" onClick={() => setTheme('dark')}>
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
        <button
          type="button"
          onClick={() => {
            if (mounted) window.__kit = undefined;
            setMounted(!mounted);
          }}
        >
          {mounted ? 'Unmount' : 'Mount'}
        </button>
        <button type="button" onClick={() => setPriceVisible(!priceVisible)}>
          {priceVisible ? 'Hide price' : 'Show price'}
        </button>
        <label>
          Time zone{' '}
          <select
            defaultValue="UTC"
            onChange={(event) => setTimeZone(event.target.value)}
          >
            {TIME_ZONES.map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>
        </label>
      </div>
      {mounted && (
        <TradeChart
          className="demo__chart"
          candles={candles}
          timeframe={STEP}
          precision={2}
          theme={theme}
          timeZone={timeZone}
          features={FEATURES}
          priceVisible={priceVisible}
          legend={{ title: 'DEMO', instrument: 'Synthetic' }}
          layers={layers}
          onCrosshair={onCrosshair}
          onReady={onReady}
        />
      )}
    </main>
  );
}

const root = document.getElementById('root');

if (root)
  createRoot(root).render(
    <StrictMode>
      <Demo />
    </StrictMode>,
  );
