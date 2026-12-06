import type { HandlerList } from './extensions';
import type { PointerHit, PointerKind } from './types';

type Veto<Event> = HandlerList<[Event], boolean | void>;

export interface DomEventsOptions {
  container: HTMLElement;
  pointer: Record<PointerKind, Veto<PointerHit>>;
  key: Veto<KeyboardEvent>;
  wheel: Veto<WheelEvent>;
  /** The pointer event in container pixels, with the time and price under it. */
  hit(event: MouseEvent): PointerHit;
  /** The core's own wheel handling, unless an extension handled the event. */
  coreWheel(event: WheelEvent): void;
  /** An extension took a press: the chart must not pan or zoom until it ends. */
  lockInput(locked: boolean): void;
  pointerLeft(): void;
  /** A press ended; the price scale may have been dragged off auto. */
  pointerUp(): void;
}

/**
 * Listens to the DOM for the core. Every listener first runs the extensions' handlers in
 * registration order; one that returns `true` handled the event, and the core skips its default.
 * Returns `stop`, which stops listening, and `release`, which ends a held press early.
 */
export function listenDom(options: DomEventsOptions): {
  stop(): void;
  release(): void;
} {
  const { container, pointer } = options;
  const doc = container.ownerDocument;
  const win = doc.defaultView;
  let pressed = false;
  let locked = false;

  // A cancelled press, a lost focus or the extension itself: no `pointerup` may ever come.
  const release = (): void => {
    pressed = false;
    if (!locked) return;
    locked = false;
    options.lockInput(false);
  };

  const handled = (kind: PointerKind, event: MouseEvent): boolean =>
    pointer[kind].count() > 0 && pointer[kind].handled(options.hit(event));

  const onDown = (event: PointerEvent): void => {
    pressed = true;
    if (!handled('down', event)) return;
    locked = true;
    options.lockInput(true);
  };
  // On the document: a press may end outside the chart.
  const onUp = (event: PointerEvent): void => {
    const inside =
      event.target instanceof Node && container.contains(event.target);
    if (!pressed && !inside) return;
    pressed = false;
    handled('up', event);
    if (locked) options.lockInput(false);
    locked = false;
    options.pointerUp();
  };
  const onWheel = (event: WheelEvent): void => {
    if (!options.wheel.handled(event)) options.coreWheel(event);
  };
  // Keys go to the chart under the pointer or with the focus in it.
  const onKey = (event: KeyboardEvent): void => {
    const focused = container.contains(doc.activeElement);
    if (focused || container.matches(':hover')) options.key.handled(event);
  };

  const removers = [
    // Capture runs before the chart's own handlers, so a press can stop the panning in time.
    on(container, 'pointerdown', onDown, true),
    onDocument(doc, 'pointerup', onUp),
    onDocument(doc, 'pointercancel', release),
    ...(win ? [onWindow(win, 'blur', release)] : []),
    on(container, 'pointermove', (event) => handled('move', event)),
    on(container, 'pointerleave', () => options.pointerLeft()),
    on(container, 'click', (event) => handled('click', event)),
    on(container, 'dblclick', (event) => handled('dblclick', event)),
    onDocument(doc, 'keydown', onKey),
    // Capture, so the zoom runs before the chart handles the wheel; not passive, to stop the page.
    on(container, 'wheel', onWheel, { capture: true, passive: false }),
  ];
  return {
    stop: () => removers.forEach((remove) => remove()),
    release,
  };
}

function on<Type extends keyof HTMLElementEventMap>(
  target: HTMLElement,
  type: Type,
  listener: (event: HTMLElementEventMap[Type]) => void,
  options?: AddEventListenerOptions | boolean,
): () => void {
  target.addEventListener(type, listener, options);
  return () => target.removeEventListener(type, listener, options);
}

function onDocument<Type extends keyof DocumentEventMap>(
  target: Document,
  type: Type,
  listener: (event: DocumentEventMap[Type]) => void,
): () => void {
  target.addEventListener(type, listener);
  return () => target.removeEventListener(type, listener);
}

function onWindow<Type extends keyof WindowEventMap>(
  target: Window,
  type: Type,
  listener: (event: WindowEventMap[Type]) => void,
): () => void {
  target.addEventListener(type, listener);
  return () => target.removeEventListener(type, listener);
}
