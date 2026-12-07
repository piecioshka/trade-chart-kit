import type { FootprintBar, FootprintCell } from './types';
/** A round price step that splits `range` into about `rows` rows, never under `tick`. */
export declare function rowStep(range: number, tick: number, rows?: number): number;
/** A bar's cells merged into rows of `step`, keyed by each row's lowest price. */
export declare function groupLevels(bar: FootprintBar, step: number): Map<number, FootprintCell>;
