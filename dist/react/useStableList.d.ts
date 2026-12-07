/** Same length and every item the very same object. */
export declare function sameItems<T>(a: readonly T[], b: readonly T[]): boolean;
/**
 * The list as it was while its items stay the same objects, so a new array of the same items
 * (an inline `[item]` in a parent's render) changes nothing downstream.
 */
export declare function useStableList<T>(list: readonly T[]): readonly T[];
