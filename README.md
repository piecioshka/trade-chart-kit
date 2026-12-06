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
npm i github:piecioshka/trade-chart-kit#v0.0.7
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

### Without React

A host app without React can import the price alerts plugin from its own entry, which pulls in no React code:

```ts
import { UserPriceAlerts } from 'trade-chart-kit/alerts';
```

## License

[The MIT License](https://piecioshka.mit-license.org) @ 2026

Bundled code from TradingView's Lightweight Charts (the price alerts plugin and `@tradingview/lwc-toolkit`) is licensed under Apache-2.0, see [THIRD_PARTY_LICENSES](THIRD_PARTY_LICENSES).
