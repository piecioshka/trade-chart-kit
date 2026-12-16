import type { Page } from '@playwright/test';

/** Opens the demo on its generated bars and waits until it has exposed the core. */
export async function openDemo(page: Page, query = ''): Promise<void> {
  await page.goto(`/?data=generated${query}`);
  await page.waitForFunction(() => window.__kit !== undefined);
}

/** Two frames: the library applies a new range and redraws in its next frame. */
export async function nextFrames(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
}

/** The part of the time scale the specs use, on plain numbers. */
export interface BarScale {
  logicalToCoordinate(logical: number): number | null;
  coordinateToLogical(x: number): number | null;
  getVisibleLogicalRange(): Range | null;
  options(): { barSpacing: number };
  width(): number;
}

export interface Range {
  from: number;
  to: number;
}

/** The visible logical range of the time scale. */
export async function visibleRange(page: Page): Promise<Range> {
  await nextFrames(page);
  return page.evaluate(() => {
    const range = window.__kit?.extensions.chart
      .timeScale()
      .getVisibleLogicalRange();
    return range
      ? { from: range.from, to: range.to }
      : { from: Number.NaN, to: Number.NaN };
  });
}

/** Client coordinates of the newest candle, at the middle of the chart's height. */
export async function newestCandlePoint(
  page: Page,
): Promise<{ x: number; y: number }> {
  await nextFrames(page);
  return page.evaluate(() => {
    const kit = window.__kit;
    if (!kit) throw new Error('the core is not exposed');
    const { chart } = kit.extensions;
    const element = chart.chartElement().getBoundingClientRect();
    const last = kit.extensions.candles().length - 1;
    const left = chart.priceScale('left').width();
    // Method parameters are bivariant, so plain numbers stand in for the branded `Logical`.
    const scale: BarScale = chart.timeScale();
    const x = scale.logicalToCoordinate(last);
    return {
      x: element.left + left + (x ?? Number.NaN),
      y: element.top + element.height / 2,
    };
  });
}

/** Errors the page throws or logs. */
export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}
