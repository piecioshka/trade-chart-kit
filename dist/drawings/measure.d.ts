import type { DrawingPoint } from './model';
export interface MeasureStats {
    change: number;
    percent: number;
    bars: number;
    seconds: number;
}
/** What a measurement from `a` to `b` shows; `bars` is counted by the caller. */
export declare function measureStats(a: DrawingPoint, b: DrawingPoint, bars: number): MeasureStats;
/** The two largest units of a span: `45m`, `5h`, `1d 2h`. */
export declare function formatDuration(seconds: number): string;
/** The two lines of a measurement's label; `barsLabel` has `{count}` for the bars. */
export declare function measureLines(stats: MeasureStats, formatPrice: (price: number) => string, barsLabel: string): [string, string];
