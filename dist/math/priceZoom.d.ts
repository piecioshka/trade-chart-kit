import { type IPriceScaleApi } from 'lightweight-charts';
/** Zooms price scales around their middle. */
export declare class PriceZoom {
    /**
     * The range last set on a logarithmic scale, and how the chart reports it:
     * rounded to a price step, which would swallow the small steps of a trackpad.
     */
    private last;
    zoom(scale: IPriceScaleApi, factor: number): void;
}
