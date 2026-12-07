import { type MouseEventParams } from 'lightweight-charts';
import type { CandlesKind, ChartExtensions, IndicatorsUpdateKind, TradeChartEvents } from '../core/types';
import type { Tool } from '../drawings/drawingTools';
import type { ChartIndicator, IndicatorOutput } from './types';
export interface IndicatorsFeatureOptions {
    extensions: Pick<ChartExtensions, 'chart' | 'addPane' | 'candles' | 'onPointer'>;
    /** The palette's `level` color, for levels without a color of their own. */
    levelColor(): string;
    events(): Pick<TradeChartEvents, 'onIndicatorEdit'>;
    /** The tool of the drawings: only the cursor opens an indicator. */
    tool(): Tool;
    /** The drawing at a point of the main pane; a double-click there is the drawing's. */
    drawingAt(x: number, y: number): string | null;
    /** The alert line at a height of the main pane; a double-click there is the alert's. */
    alertIdAt(y: number): string | null;
}
/**
 * Indicators of the host: their outputs as series on the price pane or in panes of their own
 * under it. Other bars compute everything again; a tick or a new bar updates only the live bar
 * of each line (from the indicator's tail when it has one). Nothing is drawn and nothing is
 * computed until `sync(true)`. The core calls it directly on each change of the bars, after the
 * price series took them, and reports the update to the host after that.
 */
export declare class IndicatorsFeature {
    private readonly options;
    private indicators;
    private entries;
    /** Panes of the indicators under the main one, top to bottom. */
    private panes;
    private enabled;
    /** Values of each visible indicator on the newest bar, by id. */
    private latest;
    /** The last crosshair move, for a double-click at its point. */
    private crosshair;
    constructor(options: IndicatorsFeatureOptions);
    /** Draws or removes everything; true when the state changed. */
    sync(enabled: boolean): boolean;
    /** The host's list; hidden ones stay in it but draw nothing. True when anything was drawn. */
    setIndicators(list: readonly ChartIndicator[]): boolean;
    /**
     * Computes these indicators again, after data of the host they use changed; a change in the
     * number of their outputs rebuilds every series. True when that drew anything: false for none
     * of them on the chart, or for ones without outputs (their values stay empty).
     */
    refreshIndicators(ids: readonly string[]): boolean;
    /** Draws everything again, after the level color changed say; true when on. */
    repaint(): boolean;
    /**
     * New bars of the core, after the price series took them: other bars compute everything
     * again (`full`), a new bar recomputes the once-per-bar indicators and puts the live bar of
     * the others (`bar`), a tick only the live bar (`tick`). Null while off.
     */
    candlesChanged(kind: CandlesKind): IndicatorsUpdateKind | null;
    /** The values of each visible indicator on the newest bar, by id; none while off. */
    latestValues(): Record<string, number[]>;
    /** The values of each visible indicator under the crosshair, by id; none while off. */
    crosshairMoved(param: MouseEventParams): Record<string, number[]>;
    /** The visible indicators' outputs on the loaded bars; none while the feature is off. */
    outputs(): {
        id: string;
        outputs: IndicatorOutput[];
    }[];
    /** Elements of the indicator panes under the main one, top to bottom. */
    paneElements(): HTMLElement[];
    private chart;
    private visible;
    private compute;
    /** Bar times for a line that breaks between runs; undefined for the others. */
    private gapTimes;
    /**
     * New data for the series of these entries (`data`), or a rebuild of every series when their
     * output count changed (`rebuilt`); `empty` when none of them has outputs, `none` for no
     * entries.
     */
    private refreshEntries;
    /** The live bar of every indicator that follows the ticks. */
    private updateTails;
    private writeLive;
    private remember;
    /**
     * A double-click near an indicator line with the cursor, not on a drawing or an alert line
     * of the price pane, opens that indicator.
     */
    private onDoubleClick;
    private setOutputData;
    private render;
    /** Each pane indicator in the next pane of its own, the overlays on the price pane. */
    private place;
    private clearSeries;
    /** As many indicator panes as asked for; the ones already there stay. */
    private syncPanes;
    private restoreStretch;
    private addSeries;
    private addOutput;
    /** Guide levels as price lines of the series, without labels on the scale. */
    private addLevels;
}
