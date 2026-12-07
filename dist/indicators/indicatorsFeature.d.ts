import type { ChartExtensions } from '../core/types';
import type { ChartIndicator, IndicatorOutput } from './types';
export interface IndicatorsFeatureOptions {
    extensions: Pick<ChartExtensions, 'chart' | 'addPane' | 'candles' | 'onCandles'>;
    /** The palette's `level` color, for levels without a color of their own. */
    levelColor(): string;
}
/**
 * Indicators of the host: their outputs as series on the price pane or in panes of their own
 * under it, recomputed on every change of the bars but a tick or a new bar. Nothing is drawn
 * and nothing is computed until `sync(true)`.
 */
export declare class IndicatorsFeature {
    private readonly options;
    private indicators;
    private entries;
    /** Panes of the indicators under the main one, top to bottom. */
    private panes;
    private detach;
    constructor(options: IndicatorsFeatureOptions);
    /** Draws or removes everything; the same state twice does nothing. */
    sync(enabled: boolean): void;
    /** The host's list; hidden ones stay in it but draw nothing. */
    setIndicators(list: readonly ChartIndicator[]): void;
    /**
     * Computes these indicators again, after data of the host they use changed; a change in the
     * number of their outputs rebuilds every series.
     */
    refreshIndicators(ids: readonly string[]): void;
    /** Draws everything again, after the level color changed say. */
    repaint(): void;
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
