import type { DrawingsPrimitive } from './DrawingsPrimitive';
import {
  defaultStyle,
  type ChartDrawing,
  type DrawingKind,
  type DrawingPoint,
} from './model';

/** A drawing that is not the host's: the one being placed, with the default look. */
export function draft(
  id: string,
  kind: DrawingKind,
  points: DrawingPoint[],
  defaultText = '',
): ChartDrawing {
  return {
    id,
    kind,
    points,
    style: defaultStyle(kind),
    // A line can have a text, but starts without one.
    text: kind === 'text' ? defaultText : '',
    locked: false,
  };
}

/**
 * The one drawing that is not the host's (the pending drawing, the brush stroke or the
 * measurement) on the primitive. A keyed preview is drawn only when its key changed.
 */
export class PreviewView {
  private key = '';

  constructor(private readonly primitive: () => DrawingsPrimitive | null) {}

  /** Shows a drawing, or none; the next keyed preview draws again. */
  show(preview: ChartDrawing | null): void {
    this.key = '';
    this.primitive()?.update({ preview });
  }

  /** Shows a preview unless the one for the same key is already there. */
  showKeyed(key: string, build: () => ChartDrawing): void {
    if (key === this.key) return;
    this.key = key;
    this.primitive()?.update({ preview: build() });
  }
}
