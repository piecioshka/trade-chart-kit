/** Compact volume, e.g. `1.2K`, `4.56M`: big figures shortened, trailing zeros dropped. */
export declare function formatVolume(value: number): string;
/** A signed value with a fixed number of decimals, e.g. `+0.50`. */
export declare function formatSigned(value: number, digits: number): string;
/** A signed percentage with 2 decimals, e.g. `+0.62%`; ties round to even. */
export declare function formatPercent(value: number): string;
