# trade-chart-kit

One candlestick chart for every trading app: a ready trading chart as a React component.

## Features ✨

- 🕯️ Candlestick, line, area and Heikin Ashi charts as a single React component
- 🔄 Live updates: last candle ticks, new bars and history prepends without a redraw
- 🖱️ Cursor-anchored wheel zoom that keeps the bar under the pointer
- 🌍 Time zone aware axis with session breaks, weekends and a bar countdown
- 🎯 High and low markers, round price levels and future time labels
- 🧩 Extension API for markers, price lines and custom primitives
- 🏷️ Companion legend with OHLC, change and your own button labels
- 🎨 Light and dark palettes, ships its own stylesheet
- ⚛️ React 19 ready, marked `"use client"` for Next.js and Astro islands
- 📦 Installed straight from a git tag, no registry needed

## Install 📥

```bash
npm i github:piecioshka/trade-chart-kit#v0.0.1
```

## Usage

```tsx
import { TradeChart } from 'trade-chart-kit';
import 'trade-chart-kit/style.css';

export function Chart({ candles }) {
  return <TradeChart candles={candles} timeZone="Europe/Warsaw" />;
}
```

## License

[The MIT License](https://piecioshka.mit-license.org) @ 2026
