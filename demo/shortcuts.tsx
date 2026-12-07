import { useEffect, useRef, type RefObject } from 'react';

const SHORTCUTS: readonly (readonly [string, string])[] = [
  ['?', 'Open this cheat sheet'],
  ['Esc', 'Close this cheat sheet'],
  ['T', 'Switch the page and chart theme'],
  ['R', 'Reset the view'],
  ['L', 'Scroll to the newest bar'],
  ['Enter', 'End the path being drawn'],
];

const GESTURES: readonly (readonly [string, string])[] = [
  ['Drag', 'Pan the bars'],
  ['Wheel', 'Zoom, the newest bar stays in place'],
  ['Cmd/Ctrl + wheel', 'Zoom around the cursor'],
  ['Shift + wheel', 'Pan the bars'],
  ['Wheel on the price axis', 'Stretch or squeeze the prices'],
  ['Drag the price axis', 'Stretch or squeeze the prices'],
  ['Double click the price axis', 'Back to auto scale'],
  ['Pinch', 'Zoom on a touch screen'],
  ['Shift + click', 'Measure from here, a click fixes it'],
  ['Esc on the chart', 'Drop the measure and the points placed so far'],
  ['Double click a drawing', 'Edit the drawing'],
];

function List({ rows }: { rows: readonly (readonly [string, string])[] }) {
  return (
    <dl className="shortcuts__list">
      {rows.map(([keys, what]) => (
        <div key={keys} className="shortcuts__row">
          <dt>
            <kbd className="shortcuts__key">{keys}</kbd>
          </dt>
          <dd className="shortcuts__what">{what}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Keys typed into a field belong to the field. */
const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName));

/** Single keys of the page; none fires with a modifier or inside a field. */
export function usePageKeys(keys: Record<string, () => void>) {
  const latest = useRef(keys);
  latest.current = keys;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (typing(event.target)) return;
      const action = latest.current[event.key.toLowerCase()];
      if (!action) return;
      event.preventDefault();
      action();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
}

/** The native modal dialog: Esc closes it and the browser gives the focus back. */
export function ShortcutsDialog({
  dialogRef,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>;
}) {
  return (
    <dialog
      ref={dialogRef}
      className="shortcuts"
      aria-labelledby="shortcuts-title"
    >
      <div className="shortcuts__head">
        <h2 id="shortcuts-title" className="shortcuts__title">
          Keyboard shortcuts
        </h2>
        <form method="dialog">
          <button type="submit" className="button button--small">
            Close
          </button>
        </form>
      </div>
      <h3 className="shortcuts__section">Page</h3>
      <List rows={SHORTCUTS} />
      <h3 className="shortcuts__section">Chart</h3>
      <List rows={GESTURES} />
    </dialog>
  );
}
