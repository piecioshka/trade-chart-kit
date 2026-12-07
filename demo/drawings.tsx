import { useEffect, useMemo, useRef, useState } from 'react';
import {
  defaultStyle,
  type ChartDrawing,
  type DrawingKind,
  type DrawingPoint,
  type PatternBar,
  type Tool,
} from '../src/index';
import { SelectField } from './controls';

declare global {
  interface Window {
    /** The drawings in the playground's state, for the e2e specs. */
    __drawings?: readonly ChartDrawing[];
    /** How many times the chart reported a moved drawing, for the e2e specs. */
    __drawingMoves?: number;
  }
}

/** The tools the playground offers, in the order of the select. */
export const TOOLS: readonly Tool[] = [
  'cursor',
  'alert',
  'trend',
  'hline',
  'rectangle',
  'path',
  'brush',
  'long',
  'text',
];

/** The drawings of the playground and what the chart reports about them. */
export function useDrawings() {
  const [drawings, setDrawings] = useState<readonly ChartDrawing[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [tool, setTool] = useState<Tool>('cursor');
  const counter = useRef(0);
  const handlers = useMemo(
    () => ({
      onDrawingAdd: (
        kind: DrawingKind,
        points: DrawingPoint[],
        bars?: PatternBar[],
      ) => {
        counter.current += 1;
        const drawing: ChartDrawing = {
          id: `drawing-${counter.current}`,
          kind,
          points,
          style: defaultStyle(kind),
          text: kind === 'text' ? 'Text' : '',
          ...(bars ? { bars } : {}),
        };
        setEditing(null);
        setDrawings((previous) => [...previous, drawing]);
      },
      onDrawingMove: (id: string, points: DrawingPoint[]) => {
        window.__drawingMoves = (window.__drawingMoves ?? 0) + 1;
        setEditing(null);
        setDrawings((previous) =>
          previous.map((drawing) =>
            drawing.id === id ? { ...drawing, points } : drawing,
          ),
        );
      },
      onDrawingSelect: (id: string | null) => {
        setEditing(null);
        setSelected(id);
      },
      onDrawingEdit: (id: string) => setEditing(id),
    }),
    [],
  );
  useEffect(() => {
    window.__drawings = drawings;
  }, [drawings]);
  return { drawings, selected, editing, tool, setTool, handlers };
}

export function DrawingsGroup(props: {
  tool: Tool;
  count: number;
  selected: string | null;
  editing: string | null;
  onTool(tool: Tool): void;
}) {
  return (
    <fieldset className="group">
      <legend className="group__title">Drawing tools</legend>
      <SelectField
        label="Tool"
        value={props.tool}
        options={TOOLS}
        onChange={props.onTool}
      />
      <p className="drawings-status" aria-live="polite">
        <span>Drawings: {props.count}</span>
        <span>Selected: {props.selected ?? 'none'}</span>
        {props.editing !== null && <span>Editing {props.editing}</span>}
      </p>
    </fieldset>
  );
}
