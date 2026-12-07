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
- 🌍 Time zone aware time axis _(any IANA zone, the browser's by default; weekdays and months in your own language)_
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
- 📏 Horizontal price lines _(color, title, width and dash; the same id replaces a line)_
- 📐 Normal, logarithmic and percent price scales
- 🎛️ Display options for every detail _(grid, margins, font size, candle colors, borders, wicks, last price line and label, line width and dash)_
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
npm i github:piecioshka/trade-chart-kit#v0.0.10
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

### Without React

A host app without React can import the price alerts plugin from its own entry, which pulls in no React code:

```ts
import { UserPriceAlerts } from 'trade-chart-kit/alerts';
```

## License

[The MIT License](https://piecioshka.mit-license.org) @ 2026

Bundled code from TradingView's Lightweight Charts (the price alerts plugin and `@tradingview/lwc-toolkit`) is licensed under Apache-2.0, see [THIRD_PARTY_LICENSES](THIRD_PARTY_LICENSES).
