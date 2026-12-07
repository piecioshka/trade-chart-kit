/** Bought and sold volume at one price within one bar. */
export interface FootprintCell {
    buy: number;
    sell: number;
}
/** One bar's trades by price, as the source printed them. */
export interface FootprintBar {
    /** Bar start, UNIX seconds. */
    time: number;
    levels: Map<number, FootprintCell>;
}
