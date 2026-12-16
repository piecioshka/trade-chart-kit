/** `hex` mixed with white (`weight` > 0) or black (`weight` < 0). */
export declare function mix(hex: string, weight: number): string;
/** The `#rrggbb` color `share` (0 to 1) of the way from `from` to `to`. */
export declare function mixColors(from: string, to: string, share: number): string;
/** `rgba()` of a `#rrggbb` color at an opacity in percent. */
export declare function withOpacity(hex: string, opacity: number): string;
/** Any `#rrggbb` or `rgba()` color made more transparent by `opacity` percent. */
export declare function colorWithOpacity(color: string, opacity: number): string;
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
export declare const CHART_PALETTES: Record<'light' | 'dark', ChartPalette>;
/**
 * Black or white, whichever reads better on `background` by the WCAG contrast
 * ratio. Anything but `#rrggbb` gets white, the usual text on chart labels.
 */
export declare function contrastText(background: string): '#000000' | '#ffffff';
