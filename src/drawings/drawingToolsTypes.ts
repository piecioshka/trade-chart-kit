import type { ChartExtensions, TradeChartEvents } from '../core/types';
import type { DrawingsPrimitive } from './DrawingsPrimitive';
import type { ChartDrawing, DrawingKind } from './model';

/** What a click on the chart does: select, add an alert, or place a drawing of a kind. */
export type Tool = 'cursor' | 'alert' | DrawingKind;

/** What the tools read from the core at the moment they need it. */
export interface DrawingToolsContext {
  barSeconds: number;
  skipWeekends: boolean;
  /** The drawing magnet; Cmd or Ctrl held turns it the other way around. */
  magnet: boolean;
}

export interface DrawingToolsOptions {
  extensions: Pick<
    ChartExtensions,
    | 'chart'
    | 'container'
    | 'candles'
    | 'onPointer'
    | 'onCrosshairMove'
    | 'onKey'
    | 'priceAt'
    | 'timeAt'
    | 'priceSeries'
    | 'releaseInput'
  >;
  events(): TradeChartEvents;
  state(): DrawingToolsContext;
  /** The attached primitive, or null while the feature is off. */
  primitive(): DrawingsPrimitive | null;
  /** The host's drawings, as last passed. */
  drawings(): readonly ChartDrawing[];
  /** Shows a dragged drawing in its new place until the host passes its own list. */
  keepDrawings(drawings: readonly ChartDrawing[]): void;
  /** Whether alert lines take presses (`alertInput()`) has changed. */
  alertInputChanged(): void;
}
