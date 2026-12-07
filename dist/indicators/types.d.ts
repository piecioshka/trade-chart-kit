import type { Candle, LineDash } from '../types';
/** One line or histogram an indicator draws. */
export interface IndicatorOutput {
    /** Unique within the indicator. */
    key: string;
    color: string;
    kind: 'line' | 'histogram';
    /** A point's own color applies to a histogram bar only. */
    points: {
        time: number;
        value: number;
        color?: string;
    }[];
    /** Drawn 1 px wide unless the indicator sets its own width. */
    thin?: true;
    /** A price scale of its own, so its values do not squash the other outputs. */
    ownScale?: true;
}
/** The value of one output on the live bar, or null for no value there. */
export type TailValue = {
    value: number;
    color?: string;
} | null;
/**
 * An indicator of the host app as the chart sees it: what it draws and how. The chart knows
 * no indicator by name; the host computes the outputs.
 */
export interface ChartIndicator {
    id: string;
    /** On the price pane, or in a pane of its own under it. */
    placement: 'overlay' | 'pane';
    /** The outputs on the given bars, oldest first. */
    compute(candles: readonly Candle[]): IndicatorOutput[];
    /**
     * A computer of the live bar's values, one per output, built on the closed bars; without it
     * a tick recomputes everything.
     */
    tail?(closed: readonly Candle[]): (live: Candle) => TailValue[];
    /** `bar`: ticks change nothing, a new bar recomputes. Default `tick`. */
    updates?: 'tick' | 'bar';
    /** A bar with no value breaks the line. */
    gaps?: true;
    /** Guide levels on the first output, as horizontal lines. */
    levels?: readonly number[];
    /** Default the palette's `level` color. */
    levelColor?: string;
    /** Default 1. */
    levelWidth?: number;
    /** Default `dashed`. */
    levelDash?: LineDash;
    /** Line width of every line; default 2, or 1 for a thin output. */
    lineWidth?: number;
    /** 0 to 100 for every line and bar; default 100. */
    opacity?: number;
    /** Default `solid`. */
    dash?: LineDash;
    /** Short label for the legend. */
    name: string;
    /** Name with the parameters, for the legend and the buttons' labels. */
    fullName: string;
    /** Kept in the list (its legend row stays), but draws nothing and has no pane. */
    hidden?: boolean;
    /** Shown in the legend instead of the values. */
    valueText?: string;
}
