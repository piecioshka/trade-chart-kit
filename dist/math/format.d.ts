/** Compact volume, e.g. `1.20K`, `4.56M`. Same format as the legend. */
export declare function formatVolume(value: number): string;
/** A signed percentage with 2 decimals, e.g. `+0.63%`. Same format as the legend. */
export declare function formatPercent(value: number): string;
/**
 * A traded size kept short for narrow columns: 3, 0.25, 0.003, 43, 1.5K, 2.1M.
 * Tiny crypto sizes keep their first digits instead of rounding to 0.00.
 */
export declare function formatSize(value: number, tight?: boolean): string;
