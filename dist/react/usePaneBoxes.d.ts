import { type RefObject } from 'react';
import type { TradeChartCore } from '../core/TradeChartCore';
import type { ChartIndicator } from '../indicators/types';
export interface PaneBox {
    top: number;
    bottom: number;
}
/**
 * Where the pane headers go and which pane the pointer is over. The tops go to a stylesheet
 * scoped by `chartId`, so no element gets an inline style.
 */
export declare function usePaneBoxes(core: TradeChartCore | null, containerRef: RefObject<HTMLDivElement | null>, indicators: readonly ChartIndicator[], panes: number): {
    boxes: PaneBox[];
    hovered: number | null;
    chartId: string;
    onPointer: (clientY: number | null) => void;
};
