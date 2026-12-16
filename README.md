[![trade-chart-kit: one candlestick chart for every trading app](docs/banner.png)](https://piecioshka.github.io/trade-chart-kit/)

# trade-chart-kit

One candlestick chart for every trading app, as a single React component.

**[Live demo](https://piecioshka.github.io/trade-chart-kit/)**: a playground where every option of the chart switches live.

## Features ✨

- 🕯️ Ten ways to draw the price _(candles, hollow candles, bars, Heikin Ashi, line, line with markers, step, area, baseline, columns)_
- ⚡ Live updates without a redraw _(the last candle ticks, new bars append, older history prepends)_
- 📜 Endless history _(a callback fires when the view nears the oldest bar, so you load more)_
- 🖱️ TradingView-style wheel zoom _(on by default; plain wheel keeps the newest bar in place, Cmd/Ctrl + wheel zooms around the cursor, Shift + wheel pans)_
- ↕️ Wheel over the price axis stretches or squeezes the prices _(auto scale turns off and comes back with one call)_
- 🌍 Time zone aware time axis _(any IANA zone through the `timeZone` prop, the browser's by default; daily and longer bars are labeled in UTC, so a daily bar shows its own UTC day in every zone, provided the source stamps each bar within its own UTC day (00:00 UTC or any time that day); weekdays and months in your own language)_
- 🗓️ Session breaks and shaded weekends _(both on by default; break lines at midnight of the chart's zone, weekend shading at 8% opacity, adjustable, and weekend bars can also be left out of the time axis)_
- 🎯 High and low lines _(on by default; over the visible bars or all of them, own color, width and dash)_
- ⏱️ Bar countdown on the price axis _(on by default; time left until the bar closes)_
- 🔢 Round price labels on the price axis _(on by default)_
- 📊 Volume histogram under the price _(on by default; height in percent of the chart)_
- 💧 Watermark text behind the candles _(off by default)_
- 🔮 Time labels right of the newest bar _(the crosshair shows future times too)_
- ➕ Crosshair with dash, width and a magnet that snaps to the close _(magnet off by default)_
- 🔗 Crosshair sync between several charts _(a shared bus passes the pointer time)_
- 📍 Markers on bars _(arrows, circles, squares or plain text labels)_
- 🔔 Price alerts _(off by default; a "+" by the price scale adds a line, drag it to move, click the × in its label to remove, double-click to edit; the host keeps the list; `display.alertInput: false` leaves every press to the host, and a press with a modifier key always reaches it)_
- ✏️ Drawings _(off by default; trend lines, rays, horizontal and vertical lines, channels, rectangles, Fibonacci, paths, brush, text, long and short positions and more, placed with the `tool` prop, selected and dragged by their handles, a magnet that snaps to the bar prices, Shift + click to measure bars, time and price; the host keeps the list through `onDrawingAdd`, `onDrawingMove`, `onDrawingSelect` and `onDrawingEdit`)_
- 📈 Indicators of your own _(off by default; lines and histograms on the price or in panes under it, guide levels, live updates, legend rows with values under the crosshair, eye, settings and remove)_
- 🔀 Compared instruments _(off by default; lines on the chart's bars with their change in view)_
- 🦶 Volume footprint _(off by default; the chart type `footprint` writes the volume sold × bought at each price row inside the bars you give it, with the point of control outlined and the delta under the bar)_
- 📏 Horizontal price lines _(color, title, width and dash; the same id replaces a line)_
- 📐 Normal, logarithmic and percent price scales
- 🎛️ Display options for every detail _(grid, margins, font size, candle colors, borders, wicks, last price line and label, line width and dash, a blue-to-violet price gradient on the line chart with `lineChartGradient`)_
- 👁️ Hide the price and keep the rest of the chart _(on every chart type)_
- 🧭 Navigation helpers _(scroll to the newest bar, go to a date, reset the view)_
- 📸 Chart snapshot as an image and loaded bars as table columns _(ready for a CSV export)_
- 🏷️ Companion legend with OHLC, change and volume _(each part can be hidden, the legend collapses, every label is translatable)_
- 🧩 Extension API for your own indicators, drawings and alerts _(pointer, keyboard, wheel and candle hooks, extra panes, custom primitives, price and time at any pixel)_
- 🎨 Light and dark palettes, or your own colors _(ships its own stylesheet)_
- 🛠️ Framework-free core class next to the React component _(the same chart without React)_
- ⚛️ React 19 ready, marked `"use client"` for Next.js and Astro islands _(safe to import on the server)_
- 📦 Installed straight from a git tag, no registry needed

## Install 📥

```bash
npm i github:piecioshka/trade-chart-kit#v0.0.21
```

## Usage 🚀

```tsx
import { TradeChart, type Candle } from 'trade-chart-kit';
import 'trade-chart-kit/style.css';

export function Chart({ candles }: { candles: readonly Candle[] }) {
  return (
    <TradeChart
      candles={candles}
      timeframe={3600}
      precision={2}
      timeZone="Europe/Warsaw"
    />
  );
}
```

### Drawings

Turn on `features.drawings` and keep the drawings in your own state. A click with a drawing tool reports the finished drawing, a drag with the cursor reports the new points:

```tsx
import { useState } from 'react';
import {
  TradeChart,
  defaultStyle,
  type Candle,
  type ChartDrawing,
  type Tool,
} from 'trade-chart-kit';

interface Props {
  candles: readonly Candle[];
  openEditor(id: string): void;
  addAlert(price: number): void;
}

export function DrawingChart({ candles, openEditor, addAlert }: Props) {
  const [drawings, setDrawings] = useState<ChartDrawing[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [tool] = useState<Tool>('trend');

  return (
    <TradeChart
      candles={candles}
      timeframe={3600}
      precision={2}
      features={{ drawings: true, priceAlerts: true }}
      tool={tool}
      drawings={drawings}
      selectedDrawingId={selected}
      onDrawingAdd={(kind, points, bars) =>
        setDrawings((list) => [
          ...list,
          {
            id: crypto.randomUUID(),
            kind,
            points,
            bars,
            style: defaultStyle(kind),
            // A text drawing with an empty text draws nothing.
            text: kind === 'text' ? 'Text' : '',
          },
        ])
      }
      onDrawingMove={(id, points) =>
        setDrawings((list) =>
          list.map((d) => (d.id === id ? { ...d, points } : d)),
        )
      }
      onDrawingSelect={setSelected}
      onDrawingEdit={openEditor}
      onAlertAdd={addAlert}
    />
  );
}
```

- `tool` is `cursor` (select, drag, Shift + click to measure), `alert` (a click reports `onAlertAdd(price)`) or a drawing kind
- `onPendingChange(count)` reports the points placed so far for the drawing in progress
- `display.drawingMagnet` snaps points to the bar prices, Cmd/Ctrl flips it for one click
- `texts.measureBars` translates the bar count of the measure
- Esc on the chart drops both the measure and the pending points; the core from `onReady` has the rest: `clearMeasure()` (only the measure, keeping a half-placed drawing: the one for a window Esc listener, which also fires for Esc in a dialog, a text field or on a hidden tab), `cancelInteraction()` (both, as Esc on the chart), `finishPending()` (end a path, for an Enter key), `cancelPending()`, `drawAtPointer('hline' | 'vline' | 'hray')` (a line under the pointer, `false` when it is off the chart) and `drawingAt(x, y)` (the drawing under a point; `x`, `y` are pixels from the top-left corner of `chart.chartElement()`, the frame of pointer hits and `MouseEventParams.point`, so a host with client coordinates subtracts `chartElement().getBoundingClientRect()` first)

### Indicators

Turn on `features.indicators` and give the chart your indicators. The chart knows none by name: each one computes its own outputs, and the chart draws them on the price pane (`placement: 'overlay'`) or in a pane of its own under it (`placement: 'pane'`), recomputes them when the bars change and updates the live bar on every tick:

```tsx
import { TradeChart, type Candle, type ChartIndicator } from 'trade-chart-kit';

const average: ChartIndicator = {
  id: 'average',
  placement: 'overlay',
  name: 'Average',
  fullName: 'Average 20',
  compute: (candles) => [
    {
      key: 'line',
      color: '#f5a623',
      kind: 'line',
      points: candles.slice(19).map((candle, i) => ({
        time: candle.time,
        value:
          candles.slice(i, i + 20).reduce((sum, bar) => sum + bar.close, 0) /
          20,
      })),
    },
  ],
};

// Module constants (or `useMemo`) keep the objects the same between renders.
const INDICATORS = [average];
const FEATURES = { indicators: true };

export function IndicatorChart({ candles }: { candles: readonly Candle[] }) {
  return (
    <TradeChart
      candles={candles}
      timeframe={3600}
      precision={2}
      features={FEATURES}
      indicators={INDICATORS}
      legend={{ volume: 'on', showIndicatorValues: true }}
      onIndicatorToggle={(id) => console.log('show or hide', id)}
      onIndicatorEdit={(id) => console.log('open the settings of', id)}
      onIndicatorRemove={(id) => console.log('remove', id)}
    />
  );
}
```

- Keep each indicator the same object between renders: a new array of the same items changes nothing, but a new item makes the chart compute and draw everything again and fire `onIndicatorsUpdate('full')`
- Every indicator gets a legend row (name, values under the crosshair or of the newest bar, eye, settings, remove), a hidden one too: `hidden: true` keeps the row but draws nothing and has no pane; a visible pane indicator also gets a header in its pane, with its buttons on hover
- `onIndicatorEdit(id)` fires from the settings button, the name, and a double-click on the indicator's line
- `levels`, `levelColor`, `levelWidth`, `levelDash`, `lineWidth`, `opacity`, `dash` and `gaps` style the drawing; `valueText` replaces the values in the row
- `tail(closed)` returns a computer of the live bar's values, so a tick does not compute everything again; `updates: 'bar'` makes ticks change nothing
- `legend.volume` is `off`, `on` or `hidden` (the row stays, with the eye pressed), with `onVolumeToggle`, `onVolumeEdit` and `onVolumeRemove`; `legend.showIndicatorParams` switches between `fullName` and `name`; `legend.collapsed` with `onLegendCollapse` keeps the fold state in the host
- `texts.legend.show`, `hide`, `settings` and `remove` label the buttons as `"<text>: <fullName>"`
- `onIndicatorsUpdate(kind)` reports each redraw (`full`, `bar` or `tick`), and the core from `onReady` has `refreshIndicators(ids)` (compute these again after data of yours changed) and `indicatorOutputs()` (for an export)
- `legend.extra(time)` returns a node (a badge, say) shown after the values row, in `.trade-chart-legend__extra`; `time` is the raw time of the bar the legend shows (on daily and longer bars format it in UTC to match the axis) (under the pointer, else the newest), null only without bars
- `ariaLabel` gives the chart's holder a `group` role and that name, `ariaDescribedBy` the id of the host's own text summary; the canvases are then hidden from screen readers, those added later too. Without `ariaLabel` the markup stays as it was
- The core's `exportColumns()` writes the time column in UTC for daily and longer bars, and in the chart's zone for shorter ones
- A host with its own legend composes the exported `LegendRow` and `PaneHeader`
- The exported `ChartLegend` takes `parts` (`{ ohlc, change, volume }`, each default `true`) to leave parts out of its values row, as `LegendValues` does
- The values row and the volume row leave out the volume while `features.volume` is off, and the row drops out of the expand button's count; `legend.extra` returning `false`, `null`, `undefined` or `''` adds no element
- Since v0.0.14 every legend class carries the package prefix: `.legend` is `.trade-chart-legend`, `.legend__ohlc` is `.trade-chart-legend__ohlc`, and so on for every `.legend__*` class; update host stylesheets and selectors that target the old names
- The legend colors come from CSS variables the host sets on `.trade-chart-host` or any ancestor: `--fg`, `--fg-muted`, `--up`, `--down`, `--border` and `--bg`; the stylesheet only reads them, with fallbacks, and never sets them itself

### Compare

Turn on `features.compare` and give the chart other instruments' bars. Each is a line on the price pane at the chart's own bars, with a legend row that shows its change in view:

```tsx
import { useMemo, useState } from 'react';
import { TradeChart, type Candle, type ChartDisplay } from 'trade-chart-kit';

const FEATURES = { compare: true };
const DISPLAY: Partial<ChartDisplay> = { scaleMode: 'percent' };

export function CompareChart(props: {
  candles: readonly Candle[];
  other: readonly Candle[];
}) {
  const [change, setChange] = useState<number>();
  // A new entry draws the line again, so it changes only with the other bars.
  const compare = useMemo(
    () => [
      { key: 'other', name: 'Other', color: '#9c27b0', candles: props.other },
    ],
    [props.other],
  );
  return (
    <TradeChart
      candles={props.candles}
      timeframe={3600}
      precision={2}
      features={FEATURES}
      display={DISPLAY}
      compare={compare}
      onCompareChange={(changes) => setChange(changes.other)}
      onCompareToggle={(key) => console.log('show or hide', key, change)}
      onCompareRemove={(key) => console.log('remove', key)}
    />
  );
}
```

- Keep each entry the same object between renders, as with indicators: a new entry draws its line again and fires `onCompareChange`
- `onCompareChange` reports each line's percent change from the first bar in view to the bar under the pointer (the newest one off the bars)
- A `hidden: true` entry keeps its row, draws nothing and reports no change
- The core's `comparedCloses()` gives the lines' closes on the loaded bars, for an export

### Footprint

Turn on `features.footprint`, give the chart the bars with their trades by price and set `chartType` to `footprint`. Each bar shows a row per price: the volume sold × bought, a bar as long as the row's volume tinted by the side that traded more, the busiest row outlined and the bar's delta underneath. Bars you give no trades for keep their plain candles. The chart widens its bars to 90 px while the type is on and brings the old spacing back when you leave it; with the feature off nothing of this runs. The footprint draws under the price alerts and the drawings, so their lines stay readable over the cells.

```tsx
import { TradeChart, type Candle, type FootprintBar } from 'trade-chart-kit';

const FEATURES = { footprint: true };

export function FootprintChart(props: {
  candles: readonly Candle[];
  bars: readonly FootprintBar[];
}) {
  return (
    <TradeChart
      candles={props.candles}
      timeframe={300}
      precision={2}
      chartType="footprint"
      features={FEATURES}
      footprint={props.bars}
    />
  );
}
```

- A `FootprintBar` is `{ time, levels }`: the bar start in UNIX seconds and a `Map` from price to `{ buy, sell }` volume
- Keep the bar objects the same between renders for bars that got no new trades: the list is passed on again only when an item changed, as with indicators
- Without React, call `core.setFootprint(bars)`
- `formatSize(value, tight?)` is the short size format of the cells (`1.5K`, `0.0034`)

### Margins and scale handling

- `MARGIN_UNIT_PX` (`6`) is the pixel width of one `display.marginRight` unit; the margin keeps this width at every zoom
- `OPENING_BAR_SPACING` (`1.5`) is the pixels per bar of the opening view
- `marginForBars(bars, barSpacing)` returns the `display.marginRight` that leaves `bars` blank candles at `barSpacing` (`bars * barSpacing / MARGIN_UNIT_PX`)
- `WHEEL_HANDLE_SCALE` is the `handleScale` option to use with the kit's own wheel zoom: the library's wheel is off, pinch and axis drags stay on. It is frozen and the library writes into the options it gets, so pass a copy: `handleScale: { ...WHEEL_HANDLE_SCALE }`

### Without React

A host app without React can import the price alerts plugin from its own entry, which pulls in no React code:

```ts
import { UserPriceAlerts } from 'trade-chart-kit/alerts';
```

## License

[The MIT License](https://piecioshka.mit-license.org) @ 2026

Bundled code from TradingView's Lightweight Charts (the price alerts plugin and `@tradingview/lwc-toolkit`) is licensed under Apache-2.0, see [THIRD_PARTY_LICENSES](THIRD_PARTY_LICENSES).
