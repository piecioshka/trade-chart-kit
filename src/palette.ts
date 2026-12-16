const channels = (hex: string) =>
  [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));

const toHex = (values: number[]) =>
  `#${values.map((value) => Math.round(value).toString(16).padStart(2, '0')).join('')}`;

/** `hex` mixed with white (`weight` > 0) or black (`weight` < 0). */
export function mix(hex: string, weight: number): string {
  const target = weight > 0 ? 255 : 0;
  const amount = Math.abs(weight);
  return toHex(channels(hex).map((value) => value + (target - value) * amount));
}

/** The `#rrggbb` color `share` (0 to 1) of the way from `from` to `to`. */
export function mixColors(from: string, to: string, share: number): string {
  const target = channels(to);
  return toHex(
    channels(from).map(
      (value, index) => value + ((target[index] ?? value) - value) * share,
    ),
  );
}

/** `rgba()` of a `#rrggbb` color at an opacity in percent. */
export function withOpacity(hex: string, opacity: number): string {
  const [red, green, blue] = channels(hex);
  return `rgba(${red}, ${green}, ${blue}, ${Math.max(0, Math.min(100, opacity)) / 100})`;
}

/** Any `#rrggbb` or `rgba()` color made more transparent by `opacity` percent. */
export function colorWithOpacity(color: string, opacity: number): string {
  const rgba = /^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)$/.exec(
    color,
  );
  if (!rgba) return withOpacity(color, opacity);
  const [, red, green, blue, alpha = '1'] = rgba;
  const scaled = (Number(alpha) * Math.max(0, Math.min(100, opacity))) / 100;
  return `rgba(${red}, ${green}, ${blue}, ${Number(scaled.toFixed(3))})`;
}

export interface ChartPalette {
  background: string;
  text: string;
  grid: string;
  border: string;
  crosshair: string;
  up: string;
  down: string;
  volumeUp: string;
  volumeDown: string;
  /** Line of the line, step and area chart types. */
  line: string;
  drawing: string;
  alert: string;
  /** Alert marker by the price scale: opaque and bright, it is small. */
  alertMarker: string;
  /** Price and time labels under the pointer, and the "+" next to the price. */
  crosshairLabel: string;
  level: string;
  sessionBreak: string;
  /**
   * Background of Saturday and Sunday bars, like TradingView's out-of-session shading. The core
   * fills it at `display.weekendOpacity`, so give it opaque.
   */
  weekend: string;
  /** Lines and labels of the chart's high and low. */
  highLow: string;
  watermark: string;
  /** Last price line; empty takes the color of the last candle. */
  lastPriceLine: string;
  /** Hover label of an alert line: background, text, hovered × and divider. */
  alertLabel: {
    background: string;
    text: string;
    removeHover: string;
    divider: string;
  };
}

/** Chart colors live in TS: canvas rendering cannot resolve CSS custom properties on its own. */
export const CHART_PALETTES: Record<'light' | 'dark', ChartPalette> = {
  light: {
    background: '#ffffff',
    text: '#131722',
    grid: '#f0f3fa',
    border: '#e0e3eb',
    crosshair: '#9598a1',
    up: '#089981',
    down: '#f23645',
    volumeUp: 'rgba(8, 153, 129, 0.35)',
    volumeDown: 'rgba(242, 54, 69, 0.35)',
    line: '#2962ff',
    drawing: '#2962ff',
    alert: '#787b86',
    // White would vanish on the light background, so the text color stands in.
    alertMarker: '#131722',
    crosshairLabel: '#131722',
    level: '#9598a1',
    sessionBreak: '#ff9800',
    weekend: '#2962ff',
    highLow: '#2962ff',
    watermark: 'rgba(19, 23, 34, 0.07)',
    lastPriceLine: '',
    alertLabel: {
      background: '#ffffff',
      text: '#131722',
      removeHover: '#f0f3fa',
      divider: '#f1f3fb',
    },
  },
  // TradingView's dark theme: neutral blacks and grays, measured from its screens.
  dark: {
    background: '#0f0f0f',
    text: '#b8b8b8',
    grid: '#1d1d1d',
    border: '#2e2e2e',
    crosshair: '#8c8c8c',
    up: '#089981',
    down: '#f23645',
    volumeUp: 'rgba(8, 153, 129, 0.35)',
    volumeDown: 'rgba(242, 54, 69, 0.35)',
    line: '#2962ff',
    drawing: '#2962ff',
    alert: '#8c8c8c',
    alertMarker: '#ffffff',
    crosshairLabel: '#363a45',
    level: '#555555',
    sessionBreak: '#ff9800',
    weekend: '#2962ff',
    highLow: '#2a4a8f',
    watermark: 'rgba(219, 219, 219, 0.07)',
    lastPriceLine: '',
    alertLabel: {
      background: '#131313',
      text: '#b8b8b8',
      removeHover: '#262626',
      divider: '#464646',
    },
  },
};

/** WCAG relative luminance of a `#rrggbb` color, 0 (black) to 1 (white). */
function luminance(hex: string): number {
  const [red = 0, green = 0, blue = 0] = channels(hex).map((value) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/**
 * Black or white, whichever reads better on `background` by the WCAG contrast
 * ratio. Anything but `#rrggbb` gets white, the usual text on chart labels.
 */
export function contrastText(background: string): '#000000' | '#ffffff' {
  if (!/^#[0-9a-f]{6}$/i.test(background)) return '#ffffff';
  const light = luminance(background);
  const onWhite = (1 + 0.05) / (light + 0.05);
  const onBlack = (light + 0.05) / 0.05;
  return onBlack > onWhite ? '#000000' : '#ffffff';
}
