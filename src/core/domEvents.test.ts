// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { listenDom } from './domEvents';
import { pointerLists } from './coreChart';
import { HandlerList } from './extensions';
import type { PointerHit } from './types';

let stop: () => void = () => undefined;

afterEach(() => {
  stop();
  document.body.innerHTML = '';
});

/** A chart container whose extension takes every press. */
function setUp() {
  const container = document.createElement('div');
  document.body.append(container);
  const pointer = pointerLists();
  pointer.down.add(() => true);
  const lockInput = vi.fn<(locked: boolean) => void>();
  const listening = listenDom({
    container,
    pointer,
    key: new HandlerList(),
    wheel: new HandlerList(),
    hit: (event): PointerHit => ({
      x: 0,
      y: 0,
      time: null,
      price: null,
      event,
    }),
    coreWheel: () => undefined,
    lockInput,
    pointerLeft: () => undefined,
    scaleInput: () => undefined,
  });
  stop = listening.stop;
  container.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
  return { container, lockInput, release: listening.release };
}

describe('listenDom input lock', () => {
  it('locks on a handled press and unlocks on pointerup', () => {
    const { container, lockInput } = setUp();
    expect(lockInput).toHaveBeenLastCalledWith(true);
    container.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    expect(lockInput).toHaveBeenLastCalledWith(false);
  });

  it('unlocks on pointercancel', () => {
    const { container, lockInput } = setUp();
    container.dispatchEvent(
      new PointerEvent('pointercancel', { bubbles: true }),
    );
    expect(lockInput).toHaveBeenLastCalledWith(false);
  });

  it('unlocks when the window loses the focus', () => {
    const { lockInput } = setUp();
    window.dispatchEvent(new Event('blur'));
    expect(lockInput).toHaveBeenLastCalledWith(false);
  });

  it('unlocks on release, once', () => {
    const { lockInput, release } = setUp();
    release();
    release();
    expect(lockInput.mock.calls).toEqual([[true], [false]]);
  });
});
