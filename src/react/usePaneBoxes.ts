import { useEffect, useId, useState, type RefObject } from 'react';
import type { TradeChartCore } from '../core/TradeChartCore';
import type { ChartIndicator } from '../indicators/types';
import { createDynamicStyle } from './dynamicStyle';

/** Gap between a pane's top edge and its header. */
const PANE_HEAD_INSET = 4;

export interface PaneBox {
  top: number;
  bottom: number;
}

/** Tops and bottoms of the indicator panes in container pixels, measured after each change. */
function useMeasuredPanes(
  core: TradeChartCore | null,
  containerRef: RefObject<HTMLDivElement | null>,
  indicators: readonly ChartIndicator[],
  panes: number,
): PaneBox[] {
  const [boxes, setBoxes] = useState<PaneBox[]>([]);
  useEffect(() => {
    const container = containerRef.current;
    if (!core || !container || panes === 0) {
      setBoxes([]);
      return undefined;
    }
    const measure = () => {
      const origin = container.getBoundingClientRect().top;
      setBoxes(
        core.indicatorPaneElements().map((element) => {
          const box = element.getBoundingClientRect();
          return { top: box.top - origin, bottom: box.bottom - origin };
        }),
      );
    };
    // Dragging a pane separator resizes the panes, not the chart.
    const observer =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(measure);
    // The chart builds the elements of new panes on its next frame.
    const frame = requestAnimationFrame(() => {
      measure();
      core
        .indicatorPaneElements()
        .forEach((element) => observer?.observe(element));
    });
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [core, containerRef, indicators, panes]);
  return boxes;
}

/**
 * Where the pane headers go and which pane the pointer is over. The tops go to a stylesheet
 * scoped by `chartId`, so no element gets an inline style.
 */
export function usePaneBoxes(
  core: TradeChartCore | null,
  containerRef: RefObject<HTMLDivElement | null>,
  indicators: readonly ChartIndicator[],
  panes: number,
) {
  const boxes = useMeasuredPanes(core, containerRef, indicators, panes);
  const [hovered, setHovered] = useState<number | null>(null);
  const chartId = useId();
  const [style] = useState(createDynamicStyle);
  useEffect(() => {
    style.set(
      boxes
        .map(
          (box, index) =>
            `.trade-chart-host[data-chart-id="${chartId}"] .chart__pane-head[data-pane="${index}"] { top: ${box.top + PANE_HEAD_INSET}px; }`,
        )
        .join('\n'),
    );
  }, [style, boxes, chartId]);
  useEffect(() => () => style.set(''), [style]);
  const onPointer = (clientY: number | null) => {
    const origin = containerRef.current?.getBoundingClientRect().top ?? 0;
    const y = clientY === null ? Number.NaN : clientY - origin;
    const index = boxes.findIndex((box) => y >= box.top && y < box.bottom);
    setHovered(index < 0 ? null : index);
  };
  return { boxes, hovered, chartId, onPointer };
}
