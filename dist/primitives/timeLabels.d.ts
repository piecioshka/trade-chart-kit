import type { IChartApiBase, IPrimitivePaneView, ISeriesPrimitive, SeriesAttachedParameter, Time } from 'lightweight-charts';
import type { LineDash } from '../types';
interface TimeLabelsState {
    times: readonly number[];
    barSeconds: number;
    skipWeekends: boolean;
    /** IANA time zone the labels are written in. */
    timeZone: string;
    months: readonly string[];
    grid: {
        visible: boolean;
        dash: LineDash;
    };
    gridColor: string;
}
/**
 * Labels of the time scale, also right of the newest bar, where the library's
 * own (blank here) never reach. `grid` draws the vertical lines that go with
 * them, as the library's would stand at its own labels.
 */
export declare class TimeLabels implements ISeriesPrimitive<Time> {
    private params;
    private state;
    private key;
    private ticks;
    private readonly views;
    private readonly gridViews;
    /** Panes that have the grid already. */
    private readonly panes;
    attached(params: SeriesAttachedParameter<Time>): void;
    detached(): void;
    update(patch: Partial<TimeLabelsState>): void;
    /** Vertical lines for panes added since the last call. */
    addGrid(chart: IChartApiBase<Time>): void;
    timeAxisPaneViews(): readonly IPrimitivePaneView[];
    private visible;
    private drawLabels;
    private drawGrid;
}
export {};
