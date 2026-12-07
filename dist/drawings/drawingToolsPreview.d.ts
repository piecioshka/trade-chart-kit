import type { DrawingsPrimitive } from './DrawingsPrimitive';
import { type ChartDrawing, type DrawingKind, type DrawingPoint } from './model';
/** A drawing that is not the host's: the one being placed, with the default look. */
export declare function draft(id: string, kind: DrawingKind, points: DrawingPoint[], defaultText?: string): ChartDrawing;
/**
 * The one drawing that is not the host's (the pending drawing, the brush stroke or the
 * measurement) on the primitive. A keyed preview is drawn only when its key changed.
 */
export declare class PreviewView {
    private readonly primitive;
    private key;
    constructor(primitive: () => DrawingsPrimitive | null);
    /** Shows a drawing, or none; the next keyed preview draws again. */
    show(preview: ChartDrawing | null): void;
    /** Shows a preview unless the one for the same key is already there. */
    showKeyed(key: string, build: () => ChartDrawing): void;
}
