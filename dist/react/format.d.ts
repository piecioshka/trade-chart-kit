/** Compact volume, e.g. `1.20K`, `4.56M`. Same format as the legend. */
export declare function formatVolume(value: number): string;
/** A signed value with a fixed number of decimals, e.g. `+0.50`. */
export declare function formatSigned(value: number, digits: number): string;
/** A signed percentage with 2 decimals, e.g. `+0.63%`. Same format as the legend. */
export declare function formatPercent(value: number): string;
