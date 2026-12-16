import { expect, test, type Page, type WebSocketRoute } from '@playwright/test';
import { STEP } from '../demo/data';
import { visibleRange } from './chart';

const API = 'https://api.hyperliquid.xyz/info';
const NEWEST = Date.UTC(2026, 11, 15, 12) / 1000;
const SECONDS: Record<string, number> = { '5m': STEP, '1h': 3600 };

/** Bars as the API sends them: milliseconds and prices as text. */
const apiBars = (step: number, price: number, endTime: number) =>
  Array.from({ length: 1400 }, (_, index) => ({
    t: (NEWEST - (1399 - index) * step) * 1000,
    o: String(price),
    h: String(price + 1),
    l: String(price - 1),
    c: String(price + 0.5),
    v: '12.5',
  }))
    .filter((bar) => bar.t <= endTime)
    .slice(-700);

/** Stands in for Hyperliquid, which the specs never call; intervals not known here fail. */
async function mockMarket(page: Page) {
  await page.route(API, (route) => {
    const { coin, interval, endTime } = route.request().postDataJSON().req;
    const step = SECONDS[interval];
    if (step === undefined) return route.fulfill({ status: 500 });
    const price = coin === 'xyz:BRENTOIL' ? 90 : 70;
    return route.fulfill({ json: apiBars(step, price, endTime) });
  });
  const sockets: WebSocketRoute[] = [];
  const subscriptions: string[] = [];
  await page.routeWebSocket('wss://api.hyperliquid.xyz/ws', (socket) => {
    sockets.push(socket);
    socket.onMessage((message) => subscriptions.push(String(message)));
  });
  return { sockets, subscriptions };
}

/** A state of a Brent bar, as the stream sends it. */
const liveBar = (time: number, close: number) =>
  JSON.stringify({
    channel: 'candle',
    data: {
      t: time * 1000,
      s: 'xyz:BRENTOIL',
      i: '5m',
      o: '90',
      h: '95',
      l: '89',
      c: String(close),
      v: '20',
    },
  });

const bars = (page: Page) =>
  page.evaluate(() => {
    const candles = window.__kit?.extensions.candles() ?? [];
    const last = candles.at(-1);
    return {
      first: candles[0]?.time,
      step: (last?.time ?? 0) - (candles.at(-2)?.time ?? 0),
      last,
    };
  });

test('charts the market bars and switches their timeframe', async ({
  page,
}) => {
  await mockMarket(page);
  await page.goto('/');
  const legend = page.locator('.trade-chart-legend');
  await expect(legend).toContainText('Brent');
  await expect
    .poll(() => bars(page))
    .toMatchObject({
      step: STEP,
      last: {
        time: NEWEST,
        open: 90,
        high: 91,
        low: 89,
        close: 90.5,
        volume: 12.5,
      },
    });

  await page.getByLabel('Timeframe').selectOption('3600');
  await expect.poll(async () => (await bars(page)).step).toBe(3600);

  // The day interval fails: the chart keeps its bars and the page says why.
  await page.getByLabel('Timeframe').selectOption('86400');
  await expect(page.getByText('Hyperliquid did not answer')).toBeVisible();
  await expect(page.getByLabel('Timeframe')).toHaveValue('3600');
  expect((await bars(page)).step).toBe(3600);
});

test('live bars change the newest bar and add the next one', async ({
  page,
}) => {
  const { sockets, subscriptions } = await mockMarket(page);
  await page.goto('/');
  // Brent and WTI.
  await expect.poll(() => subscriptions.length).toBe(2);
  const newest = async () => {
    const { step, last } = await bars(page);
    return [step, last?.time, last?.close];
  };
  sockets[0]?.send(liveBar(NEWEST, 92));
  await expect.poll(newest).toEqual([STEP, NEWEST, 92]);
  sockets[0]?.send(liveBar(NEWEST + STEP, 93));
  await expect.poll(newest).toEqual([STEP, NEWEST + STEP, 93]);

  // After a break the page subscribes again and the bars go on.
  await sockets[0]?.close();
  await expect.poll(() => subscriptions.length, { timeout: 10_000 }).toBe(4);
  sockets[1]?.send(liveBar(NEWEST + STEP, 94));
  await expect.poll(newest).toEqual([STEP, NEWEST + STEP, 94]);
});

test('zooming out loads older bars until the history ends', async ({
  page,
}) => {
  await mockMarket(page);
  await page.goto('/');
  await expect.poll(async () => (await bars(page)).step).toBe(STEP);
  const chart = await page.locator('.demo__chart').boundingBox();
  if (!chart) throw new Error('no chart');
  await page.mouse.move(chart.x + chart.width / 2, chart.y + 200);
  const zoomOut = async () => {
    await page.mouse.wheel(0, 100);
    const { from, to } = await visibleRange(page);
    return to - from;
  };
  // More than the 700 bars of one answer: the mocked API has two of them.
  await expect.poll(zoomOut).toBeGreaterThan(1300);
  expect((await bars(page)).first).toBe(NEWEST - 1399 * STEP);
});

test('compares the market with WTI', async ({ page }) => {
  await mockMarket(page);
  await page.goto('/');
  for (const name of ['Compare', 'Compared line'])
    await page.getByRole('checkbox', { name, exact: true }).check();
  await expect(page.getByTestId('compare-row')).toContainText('WTI');
});

test('shows generated bars when the market does not answer', async ({
  page,
}) => {
  await page.route(API, (route) => route.abort());
  await page.goto('/');
  await expect(page.locator('.trade-chart-legend')).toContainText('Synthetic');
  await expect.poll(async () => (await bars(page)).step).toBe(STEP);
});
