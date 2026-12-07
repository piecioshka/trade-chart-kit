import { useState } from 'react';

/** Same length and every item the very same object. */
export function sameItems<T>(a: readonly T[], b: readonly T[]): boolean {
  return a.length === b.length && a.every((item, i) => Object.is(item, b[i]));
}

/**
 * The list as it was while its items stay the same objects, so a new array of the same items
 * (an inline `[item]` in a parent's render) changes nothing downstream.
 */
export function useStableList<T>(list: readonly T[]): readonly T[] {
  const [stable, setStable] = useState(list);
  if (stable === list || sameItems(stable, list)) return stable;
  // Adjusting state while rendering: React renders again at once with the new list.
  setStable(list);
  return list;
}
