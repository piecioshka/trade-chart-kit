import type { Candle } from '../src/index';
import { BRENT, INTERVALS, WTI, toCandle, type ApiBar } from './hyperliquid';

const SOCKET_URL = 'wss://api.hyperliquid.xyz/ws';
const RETRY_MS = 3000;
/** The server closes a connection that is silent for a minute. */
const PING_MS = 30_000;

interface LiveHandlers {
  onBrent(candle: Candle): void;
  onWti(candle: Candle): void;
  /** The connection is back after a break: bars may be missing. */
  onReconnect(): void;
}

interface Message {
  channel: string;
  data?: ApiBar & { s: string; i: string };
}

function subscribe(socket: WebSocket, interval: string | undefined) {
  for (const coin of [BRENT, WTI])
    socket.send(
      JSON.stringify({
        method: 'subscribe',
        subscription: { type: 'candle', coin, interval },
      }),
    );
}

/** Streams the bar in progress of Brent and WTI, and connects again after a break. */
export function watchCandles(step: number, handlers: LiveHandlers): () => void {
  let socket: WebSocket | undefined;
  let opened = false;
  const receive = (text: string) => {
    const { channel, data }: Message = JSON.parse(text);
    if (channel !== 'candle' || !data) return;
    if (data.s === BRENT) handlers.onBrent(toCandle(data));
    if (data.s === WTI) handlers.onWti(toCandle(data));
  };
  const connect = () => {
    const current = new WebSocket(SOCKET_URL);
    socket = current;
    current.onopen = () => {
      subscribe(current, INTERVALS[step]);
      if (opened) handlers.onReconnect();
      opened = true;
    };
    current.onmessage = (event) => receive(String(event.data));
    current.onclose = () => {
      retry = setTimeout(connect, RETRY_MS);
    };
  };
  // Not in this task: strict mode mounts twice and would drop a half-open connection.
  let retry = setTimeout(connect, 0);
  const ping = setInterval(() => {
    if (socket?.readyState === WebSocket.OPEN)
      socket.send(JSON.stringify({ method: 'ping' }));
  }, PING_MS);
  return () => {
    clearTimeout(retry);
    clearInterval(ping);
    if (!socket) return;
    socket.onclose = null;
    socket.onmessage = null;
    socket.close();
  };
}

/** The bars with `candle` put in by its time: a newer state of a bar, or a new bar. */
export function mergeCandle(
  candles: readonly Candle[],
  candle: Candle,
): Candle[] {
  const before = candles.findLastIndex((bar) => bar.time < candle.time) + 1;
  const replaced = candles[before]?.time === candle.time ? 1 : 0;
  return candles.toSpliced(before, replaced, candle);
}
