import type { FootprintBar, FootprintCell } from './types';

/** A round price step that splits `range` into about `rows` rows, never under `tick`. */
export function rowStep(range: number, tick: number, rows = 14): number {
  const raw = Math.max(range / rows, tick);
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].find((factor) => factor * power >= raw) ?? 10;
  return Math.max(step * power, tick);
}

/** A bar's cells merged into rows of `step`, keyed by each row's lowest price. */
export function groupLevels(
  bar: FootprintBar,
  step: number,
): Map<number, FootprintCell> {
  const rows = new Map<number, FootprintCell>();
  for (const [price, cell] of bar.levels) {
    // Rounded so float steps such as 0.1 land on clean keys.
    const row = Number((Math.floor(price / step + 1e-9) * step).toFixed(10));
    const sum = rows.get(row) ?? { buy: 0, sell: 0 };
    rows.set(row, { buy: sum.buy + cell.buy, sell: sum.sell + cell.sell });
  }
  return rows;
}
