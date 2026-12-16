import {
  StrictMode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createRoot } from 'react-dom/client';
import {
  CHART_PALETTES,
  TradeChart,
  type TradeChartCore,
  VERSION,
  type Candle,
  type ChartAlert,
  type ChartExtensions,
  type CrosshairInfo,
} from '../src/index';
// The demo stands in for a consumer, which imports the stylesheet itself.
import '../src/styles.css';
import { ActionsGroup, type ChartStatus } from './actions';
import { DrawingsGroup, useDrawings } from './drawings';
import { demoFootprint } from './footprint';
import { IndicatorsGroup, useIndicators } from './indicators';
import { STEP, tick } from './data';
import {
  fetchMarketBars,
  fetchOlderBars,
  type MarketBars,
} from './hyperliquid';
import { mergeCandle, watchCandles } from './live';
import {
  labelsOf,
  loadFirstBars,
  newestCandles,
  nextCandle,
  olderCandles,
  wantsGenerated,
  type Bars,
  type Labels,
} from './market';
import {
  DataGroup,
  DisplayGroup,
  FeaturesGroup,
  type Settings,
  type Update,
} from './panel';
import { demoMarkers, demoPriceLines } from './settings';
import { ShortcutsDialog, usePageKeys } from './shortcuts';
import { usePageTheme, type Theme } from './theme';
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

const legendOf = ({ title, instrument, note }: Labels) => ({
  title,
  instrument,
  extra: (time: number | null) => (time === null ? null : <span>{note}</span>),
});
/** Bars fetched again after a broken connection. */
const MISSED_BARS = 300;
/** Fetched bars added at once near the left edge. */
const OLDER_BARS = 1000;
const REPO_URL = 'https://github.com/piecioshka/trade-chart-kit';

function initialCount(): number {
  const value = new URLSearchParams(window.location.search).get('candles');
  const count = value === null ? 500 : Number.parseInt(value, 10);
  return Number.isFinite(count) && count >= 0 ? count : 500;
}

function initialSettings(chartTheme: Theme, watermark: string): Settings {
  return {
    chartTheme,
    chartType: 'candles',
    timeZone: 'UTC',
    timeframe: STEP,
    precision: 2,
    legend: true,
    markers: false,
    priceLines: false,
    priceVisible: true,
    features: { watermark },
    display: {},
  };
}

/** The bars on the chart, kept in a ref too, so the buttons build on the newest ones. */
function useCandles(step: number, firstBars: Bars) {
  const [bars, setBars] = useState(firstBars);
  const [candles, setCandles] = useState<Candle[]>(() =>
    newestCandles(firstBars, initialCount(), step),
  );
  const ref = useRef<Candle[]>(candles);
  ref.current = candles;
  const show = useCallback((next: Candle[]) => {
    ref.current = next;
    setCandles(next);
  }, []);
  const addBar = () => {
    show([...ref.current, nextCandle(bars, ref.current.at(-1), step)]);
  };
  const tickLast = () => {
    const last = ref.current.at(-1);
    if (last) show([...ref.current.slice(0, -1), tick(last, 0.05)]);
  };
  const prepend = () => {
    const older = olderCandles(bars, ref.current[0], 100, step);
    show([...older, ...ref.current]);
  };
  /** Puts fetched older bars in front, without the ones already there. */
  const extend = (older: MarketBars) => {
    const before = (list: Candle[], first: Candle | undefined) =>
      list.filter((candle) => !first || candle.time < first.time);
    setBars(
      (all) =>
        all && {
          brent: [...before(older.brent, all.brent[0]), ...all.brent],
          wti: [...before(older.wti, all.wti[0]), ...all.wti],
        },
    );
    show([...before(older.brent, ref.current[0]), ...ref.current]);
  };
  /** Puts the bars of another timeframe on the chart. */
  const replace = (next: Bars, nextStep: number) => {
    setBars(next);
    show(newestCandles(next, Math.max(ref.current.length, 500), nextStep));
  };
  const footprint = useMemo(() => demoFootprint(candles), [candles]);
  const live = useMemo(() => {
    const onBrent = (candle: Candle) => show(mergeCandle(ref.current, candle));
    const onWti = (candle: Candle) =>
      setBars((all) => all && { ...all, wti: mergeCandle(all.wti, candle) });
    const onReconnect = () => {
      // Without an answer the gap stays until the next break or timeframe switch.
      fetchMarketBars(step).then(
        (missed) => {
          show(
            missed.brent.slice(-MISSED_BARS).reduce(mergeCandle, ref.current),
          );
          setBars((all) => all && { ...all, wti: missed.wti });
        },
        () => {},
      );
    };
    return { onBrent, onWti, onReconnect };
  }, [show, step]);
  return {
    bars,
    onMarket: bars !== null,
    candles,
    footprint,
    addBar,
    tickLast,
    prepend,
    extend,
    replace,
    live,
  };
}

/**
 * Switches the timeframe once its bars are there, so the chart never shows old bars under a new
 * timeframe. Only the newest of several quick switches counts.
 */
function useTimeframe(data: ReturnType<typeof useCandles>, update: Update) {
  const [failed, setFailed] = useState(false);
  const newest = useRef(0);
  const change = async (step: number) => {
    newest.current += 1;
    const turn = newest.current;
    const bars = data.bars && (await fetchMarketBars(step).catch(() => null));
    if (turn !== newest.current) return;
    const missing = data.bars !== null && bars === null;
    setFailed(missing);
    if (missing) return;
    data.replace(bars, step);
    update('timeframe', step);
  };
  return { change, failed };
}

/**
 * Loads older market bars when the view comes near the first one, because a zoom-out stops there:
 * first the fetched bars not shown yet, then more from the API until its history ends.
 */
function useOlderBars(data: ReturnType<typeof useCandles>, step: number) {
  const busy = useRef(false);
  /** The timeframe whose history ended, or whose request failed. */
  const ended = useRef<number | null>(null);
  const currentStep = useRef(step);
  useEffect(() => {
    currentStep.current = step;
    ended.current = null;
  }, [step]);
  return async () => {
    const first = data.candles[0];
    if (!data.bars || !first || busy.current || ended.current === step) return;
    const waiting = olderCandles(data.bars, first, OLDER_BARS, step);
    if (waiting.length > 0) {
      data.extend({ brent: waiting, wti: [] });
      return;
    }
    busy.current = true;
    const older = await fetchOlderBars(step, first.time).catch(() => null);
    busy.current = false;
    if (currentStep.current !== step) return;
    if (older?.brent.length) data.extend(older);
    else ended.current = step;
  };
}

/** The bars of the chart, live on the market, and what depends on where they come from. */
function useMarket(firstBars: Bars, step: number, update: Update) {
  const data = useCandles(step, firstBars);
  const timeframe = useTimeframe(data, update);
  const { live, onMarket } = data;
  useEffect(
    () => (onMarket ? watchCandles(step, live) : undefined),
    [onMarket, step, live],
  );
  const priceLines = useMemo(
    () => demoPriceLines(firstBars?.brent.at(-1)?.close ?? 80),
    [firstBars],
  );
  const loadOlder = useOlderBars(data, step);
  return {
    data,
    timeframe,
    priceLines,
    labels: labelsOf(firstBars),
    loadOlder,
  };
}

/** The core and what it reports, for the action buttons. */
function useCoreBridge(onLeftEdge: () => Promise<void>) {
  const leftEdge = useRef(onLeftEdge);
  leftEdge.current = onLeftEdge;
  const coreRef = useRef<TradeChartCore | undefined>(undefined);
  const [status, setStatus] = useState<ChartStatus>({
    latestVisible: true,
    autoScale: true,
  });
  const layers = useMemo(
    () => [
      () => {
        window.__layerAttached = (window.__layerAttached ?? 0) + 1;
        return () => {
          window.__layerDetached = (window.__layerDetached ?? 0) + 1;
        };
      },
      ({ chart }: ChartExtensions) => {
        const timeScale = chart.timeScale();
        // Half a view ahead, so the bars are there before the zoom or the pan needs them.
        const onRange = (range: { from: number; to: number } | null) => {
          if (range && range.from < (range.to - range.from) / 2)
            void leftEdge.current();
        };
        timeScale.subscribeVisibleLogicalRangeChange(onRange);
        return () => timeScale.unsubscribeVisibleLogicalRangeChange(onRange);
      },
    ],
    [],
  );
  const events = useMemo(
    () => ({
      onCrosshair: (info: CrosshairInfo) => {
        window.__crosshair = info;
      },
      onReady: (core: TradeChartCore) => {
        coreRef.current = core;
        window.__kit = core;
      },
      onLatestVisible: (latestVisible: boolean) =>
        setStatus((previous) => ({ ...previous, latestVisible })),
      onAutoScaleChange: (autoScale: boolean) =>
        setStatus((previous) => ({ ...previous, autoScale })),
    }),
    [],
  );
  return { core: () => coreRef.current, status, layers, events };
}

/** The alerts of the playground and what the chart reports about them. */
function useAlerts() {
  const [alerts, setAlerts] = useState<readonly ChartAlert[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const counter = useRef(0);
  const handlers = useMemo(() => {
    const add = (price: number) => {
      counter.current += 1;
      const id = `alert-${counter.current}`;
      setEditing(false);
      setAlerts((previous) => [...previous, { id, price }]);
    };
    return {
      onAlertPlus: ({ price }: { price: number }) => add(price),
      onAlertAdd: (price: number) => add(price),
      onAlertMove: (id: string, price: number) => {
        setEditing(false);
        setAlerts((previous) =>
          previous.map((alert) => (alert.id === id ? { id, price } : alert)),
        );
      },
      onAlertRemove: (id: string) => {
        setEditing(false);
        setAlerts((previous) => previous.filter((alert) => alert.id !== id));
      },
      onAlertSelect: (id: string | null) => {
        setEditing(false);
        setSelected(id);
      },
      onAlertEdit: () => setEditing(true),
    };
  }, []);
  return { alerts, selected, editing, handlers };
}

function useSettings(pageTheme: Theme, watermark: string) {
  const [settings, setSettings] = useState(() =>
    initialSettings(pageTheme, watermark),
  );
  const update: Update = useCallback((key, value) => {
    setSettings((previous) => {
      const next = { ...previous };
      next[key] = value;
      return next;
    });
  }, []);
  return { settings, update };
}

function Topbar(props: { theme: Theme; onTheme(): void; onShortcuts(): void }) {
  return (
    <header className="topbar">
      <h1 className="topbar__title">
        <img
          className="topbar__logo"
          src={`${import.meta.env.BASE_URL}favicon.svg`}
          alt=""
        />
        trade-chart-kit playground
      </h1>
      <span className="topbar__version">v{VERSION}</span>
      <span className="topbar__spacer" />
      <button
        type="button"
        className="icon-button"
        aria-label="Keyboard shortcuts"
        title="Keyboard shortcuts (?)"
        onClick={props.onShortcuts}
      >
        <span aria-hidden="true">?</span>
      </button>
      <button
        type="button"
        className="icon-button"
        aria-label="Toggle color theme"
        aria-pressed={props.theme === 'dark'}
        title="Toggle color theme (T)"
        onClick={props.onTheme}
      >
        {props.theme === 'dark' ? <SunIcon /> : <MoonIcon />}
      </button>
      <a
        className="icon-button"
        href={REPO_URL}
        aria-label="Source code on GitHub"
        title="Source code on GitHub"
      >
        <GitHubIcon />
      </a>
    </header>
  );
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function SunIcon() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </Icon>
  );
}

function MoonIcon() {
  return (
    <Icon>
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </Icon>
  );
}

function GitHubIcon() {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

function Playground({ firstBars }: { firstBars: Bars }) {
  const [pageTheme, togglePageTheme] = usePageTheme();
  const { settings, update } = useSettings(
    pageTheme,
    labelsOf(firstBars).watermark,
  );
  const { data, timeframe, priceLines, labels, loadOlder } = useMarket(
    firstBars,
    settings.timeframe,
    update,
  );
  const bridge = useCoreBridge(loadOlder);
  const alerts = useAlerts();
  const drawings = useDrawings();
  const [mounted, setMounted] = useState(true);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { candles } = data;
  const analysis = useIndicators(candles, data.bars);
  // Only new bars move the markers, a tick on the newest bar keeps them.
  const markers = useMemo(
    () =>
      settings.markers ? demoMarkers(candles.map((candle) => candle.time)) : [],
    [settings.markers, candles.length, candles[0]?.time],
  );
  const switchTheme = () => {
    update('chartTheme', pageTheme === 'dark' ? 'light' : 'dark');
    togglePageTheme();
  };
  const openShortcuts = () => dialogRef.current?.showModal();
  usePageKeys({
    '?': openShortcuts,
    t: switchTheme,
    r: () => bridge.core()?.resetView(),
    l: () => bridge.core()?.scrollToLatest(),
    enter: () => bridge.core()?.finishPending(),
  });

  return (
    <>
      <Topbar
        theme={pageTheme}
        onTheme={switchTheme}
        onShortcuts={openShortcuts}
      />
      <main className="layout">
        <section className="layout__chart" aria-label="Chart">
          {mounted && (
            <TradeChart
              className="demo__chart"
              candles={data.candles}
              timeframe={settings.timeframe}
              precision={settings.precision}
              theme={CHART_PALETTES[settings.chartTheme]}
              timeZone={settings.timeZone}
              chartType={settings.chartType}
              features={settings.features}
              display={settings.display}
              markers={markers}
              priceLines={settings.priceLines ? priceLines : NO_LINES}
              priceVisible={settings.priceVisible}
              alerts={alerts.alerts}
              selectedAlertId={alerts.selected}
              drawings={drawings.drawings}
              selectedDrawingId={drawings.selected}
              tool={drawings.tool}
              ariaLabel={labels.chart}
              legend={
                settings.legend
                  ? { ...legendOf(labels), ...analysis.legend }
                  : false
              }
              indicators={analysis.indicators}
              compare={analysis.compare}
              footprint={data.footprint}
              layers={bridge.layers}
              {...bridge.events}
              {...alerts.handlers}
              {...drawings.handlers}
              {...analysis.handlers}
            />
          )}
        </section>
        <aside className="panel" aria-label="Options">
          <fieldset className="group">
            <legend className="group__title">Data</legend>
            <div className="group__buttons">
              <button type="button" className="button" onClick={data.addBar}>
                Add bar
              </button>
              <button type="button" className="button" onClick={data.tickLast}>
                Tick
              </button>
              <button type="button" className="button" onClick={data.prepend}>
                Prepend
              </button>
              <button
                type="button"
                className="button"
                onClick={() => {
                  if (mounted) window.__kit = undefined;
                  setMounted(!mounted);
                }}
              >
                {mounted ? 'Unmount' : 'Mount'}
              </button>
              <button
                type="button"
                className="button"
                onClick={() => update('priceVisible', !settings.priceVisible)}
              >
                {settings.priceVisible ? 'Hide price' : 'Show price'}
              </button>
            </div>
            <DataGroup
              settings={settings}
              update={(key, value) => {
                if (key === 'timeframe' && typeof value === 'number')
                  void timeframe.change(value);
                else update(key, value);
              }}
            />
            {timeframe.failed && (
              <p className="group__status" role="status">
                Hyperliquid did not answer, try the timeframe again
              </p>
            )}
          </fieldset>
          <ActionsGroup
            core={bridge.core}
            status={bridge.status}
            newest={firstBars?.brent.at(-1)?.time}
          />
          <FeaturesGroup settings={settings} update={update} />
          <p className="alerts-status" aria-live="polite">
            <span>Alerts: {alerts.alerts.length}</span>
            {alerts.alerts.map((alert) => (
              <span key={alert.id} className="alerts-status__price">
                {alert.price.toFixed(settings.precision)}
              </span>
            ))}
            {alerts.editing && <span>Editing alert</span>}
          </p>
          <DrawingsGroup
            tool={drawings.tool}
            count={drawings.drawings.length}
            selected={drawings.selected}
            editing={drawings.editing}
            onTool={drawings.setTool}
          />
          <IndicatorsGroup controls={analysis.controls} />
          <DisplayGroup settings={settings} update={update} />
        </aside>
      </main>
      <ShortcutsDialog dialogRef={dialogRef} />
    </>
  );
}

const NO_LINES: never[] = [];

const root = document.getElementById('root');

function start(container: HTMLElement, firstBars: Bars) {
  createRoot(container).render(
    <StrictMode>
      <Playground firstBars={firstBars} />
    </StrictMode>,
  );
}

// The generated bars start in the same task, so the specs never meet a half-mounted page.
if (root && wantsGenerated()) start(root, null);
else if (root) void loadFirstBars().then((bars) => start(root, bars));
