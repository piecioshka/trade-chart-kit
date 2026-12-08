import type {
  IPrimitivePaneRenderer,
  IPrimitivePaneView,
  ISeriesPrimitive,
  ISeriesPrimitiveAxisView,
  SeriesAttachedParameter,
  Time,
} from 'lightweight-charts';
import type { Candle } from '../types';
import { barEnd } from '../time/barTime';
import { FIGURE_SPACE } from '../math/chartControllerMath';
import { DAY_SECONDS } from '../time/time';

type RenderTarget = Parameters<IPrimitivePaneRenderer['draw']>[0];
type BitmapScope = Parameters<
  Parameters<RenderTarget['useBitmapCoordinateSpace']>[0]
>[0];

/** The countdown box in device pixels. */
interface Box {
  width: number;
  /** Width of the price label above, which the box continues. */
  priceWidth: number;
  height: number;
  /** The space before the price's first digit. */
  indent: number;
  top: number;
}

const MINUTE = 60;
const HOUR = 60 * MINUTE;

/** Space the library leaves before a label's padding for the tick mark. */
const TICK_LENGTH = 5;

/** The same text in digits of one width, so nothing resizes every second. */
const evenDigits = (text: string) => text.replace(/\d/g, '0');

const two = (value: number) => String(value).padStart(2, '0');

/**
 * Time left until a bar closes: `mm:ss` under an hour, `hh:mm:ss` under a day,
 * `Nd hh h` beyond, the way charting apps show it.
 */
export function formatCountdown(seconds: number): string {
  const left = Math.max(0, Math.floor(seconds));
  if (left >= DAY_SECONDS)
    return `${Math.floor(left / DAY_SECONDS)}d ${two(Math.floor((left % DAY_SECONDS) / HOUR))}h`;
  const hours = Math.floor(left / HOUR);
  const rest = `${two(Math.floor((left % HOUR) / MINUTE))}:${two(left % MINUTE)}`;
  return hours > 0 ? `${two(hours)}:${rest}` : rest;
}

/**
 * Black or white text the way lightweight-charts picks it for its own labels,
 * so the countdown matches the price above it.
 */
export function labelTextColor(background: string): string {
  const rgb = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(background);
  const rgba = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(background);
  const [red, green, blue] = rgb
    ? rgb.slice(1, 4).map((part) => Number.parseInt(part, 16))
    : (rgba?.slice(1, 4).map(Number) ?? [0, 0, 0]);
  const gray = 0.199 * (red ?? 0) + 0.687 * (green ?? 0) + 0.114 * (blue ?? 0);
  return gray > 160 ? '#000000' : '#ffffff';
}

interface CountdownState {
  visible: boolean;
  last: Candle | null;
  barSeconds: number;
  /** Background: the color of the last price label. */
  up: string;
  down: string;
  /** Fixed color of the last price line, empty to follow the candle. */
  fixed: string;
}

/**
 * A box under the last price label on the price scale with the time left
 * until the newest bar closes, ticking every second.
 */
export class BarCountdownPrimitive implements ISeriesPrimitive<Time> {
  private params: SeriesAttachedParameter<Time> | null = null;
  private timer = 0;
  private state: CountdownState = {
    visible: true,
    last: null,
    barSeconds: 3600,
    up: '#089981',
    down: '#f23645',
    fixed: '',
  };
  private readonly view: IPrimitivePaneView = {
    // Under the price label at the pointer, which the chart draws on its top layer.
    zOrder: () => 'normal',
    renderer: () => ({ draw: (target) => this.draw(target) }),
  };

  /** Never drawn: its text makes the price scale wide enough for the time. */
  private readonly spacers: readonly ISeriesPrimitiveAxisView[] = [
    {
      coordinate: () => 0,
      text: () => {
        const left = this.secondsLeft();
        return left === null
          ? ''
          : FIGURE_SPACE + evenDigits(formatCountdown(left));
      },
      textColor: () => 'transparent',
      backColor: () => 'transparent',
      visible: () => false,
      tickVisible: () => false,
    },
  ];

  attached(params: SeriesAttachedParameter<Time>): void {
    this.params = params;
    this.timer = window.setInterval(() => {
      if (this.state.visible && this.state.last) params.requestUpdate();
    }, 1000);
  }

  detached(): void {
    window.clearInterval(this.timer);
    this.params = null;
  }

  update(patch: Partial<CountdownState>): void {
    this.state = { ...this.state, ...patch };
    this.params?.requestUpdate();
  }

  priceAxisPaneViews(): readonly IPrimitivePaneView[] {
    return [this.view];
  }

  priceAxisViews(): readonly ISeriesPrimitiveAxisView[] {
    return this.spacers;
  }

  /** Until the newest bar closes; null when there is nothing to count down. */
  private secondsLeft(): number | null {
    const { visible, last, barSeconds } = this.state;
    if (!visible || !last) return null;
    const left = barEnd(last.time, barSeconds) - Date.now() / 1000;
    // Long closed with no next bar, e.g. over a hidden weekend.
    return left < -MINUTE ? null : left;
  }

  private draw(target: RenderTarget): void {
    const { last } = this.state;
    const params = this.params;
    const secondsLeft = this.secondsLeft();
    if (!last || !params || secondsLeft === null) return;
    const { series, chart } = params;
    const y = series.priceToCoordinate(last.close);
    if (y === null) return;
    const color =
      this.state.fixed ||
      (last.close >= last.open ? this.state.up : this.state.down);
    const { fontSize, fontFamily } = chart.options().layout;
    // The geometry of the library's own last price label (its axis label
    // renderer), worked out the same way in device pixels, so the countdown
    // sits flush under it, as wide and starting at the same x.
    const padding = (fontSize / 12) * 5;
    const labelHeight = fontSize + 2 * ((fontSize / 12) * 2.5);
    const priceText = series.priceFormatter().format(last.close);
    const text = formatCountdown(secondsLeft);
    target.useBitmapCoordinateSpace((scope) => {
      const { context } = scope;
      context.font = `${fontSize}px ${fontFamily}`;
      const box = this.measureBox(scope, {
        y,
        text,
        priceText,
        padding,
        labelHeight,
      });
      this.paintBox(scope, box, color);
      this.paintText(scope, box, text, padding, color, fontSize, fontFamily);
    });
  }

  /** Where the countdown box goes, in device pixels. */
  private measureBox(
    {
      context,
      horizontalPixelRatio: hpr,
      verticalPixelRatio: vpr,
    }: BitmapScope,
    input: {
      y: number;
      text: string;
      priceText: string;
      padding: number;
      labelHeight: number;
    },
  ): Box {
    const { y, text, padding, labelHeight } = input;
    // The library measures digits 2-9 as 0, so labels do not jitter.
    const textWidth = Math.ceil(
      context.measureText(input.priceText.replace(/[2-9]/g, '0')).width,
    );
    const timeWidth = Math.ceil(context.measureText(evenDigits(text)).width);
    // The price on the scale starts with this space.
    const indent = context.measureText(FIGURE_SPACE).width;
    const boxWidth = (content: number) =>
      Math.round((1 + padding * 2 + content + TICK_LENGTH) * hpr);
    const priceWidth = boxWidth(textWidth);
    const tick = Math.max(1, Math.floor(vpr));
    let height = Math.round(labelHeight * vpr);
    if (height % 2 !== tick % 2) height += 1;
    const mid = Math.round(y * vpr) - Math.floor(vpr * 0.5);
    return {
      width: Math.max(priceWidth, boxWidth(indent + timeWidth)),
      priceWidth,
      height,
      indent,
      top: Math.floor(mid + tick / 2 - height / 2) + height,
    };
  }

  private paintBox(
    { context, horizontalPixelRatio: hpr }: BitmapScope,
    { width, priceWidth, height, top }: Box,
    color: string,
  ): void {
    // The last price label starts at the scale's very edge.
    const left = 0;
    const radius = 2 * hpr;
    context.fillStyle = color;
    context.beginPath();
    // Up over the label's rounded bottom corners, so the two make one box.
    context.roundRect(left, top - radius, width, height + radius, [
      0,
      0,
      radius,
      radius,
    ]);
    context.fill();
    // A time longer than the price widens the price's part of the box too.
    if (width > priceWidth) {
      context.beginPath();
      context.roundRect(
        priceWidth - radius,
        top - height,
        width - priceWidth + radius,
        height,
        [0, radius, 0, 0],
      );
      context.fill();
    }
  }

  private paintText(
    {
      context,
      horizontalPixelRatio: hpr,
      verticalPixelRatio: vpr,
    }: BitmapScope,
    { height, indent, top }: Box,
    text: string,
    padding: number,
    color: string,
    fontSize: number,
    fontFamily: string,
  ): void {
    context.font = `${fontSize * vpr}px ${fontFamily}`;
    context.fillStyle = labelTextColor(color);
    // Fainter than the price, as in charting apps.
    context.globalAlpha = 0.75;
    context.textAlign = 'left';
    context.textBaseline = 'middle';
    // The middle baseline sits by the font's box, not its digits; the
    // library corrects its labels the same way.
    const metrics = context.measureText(text);
    const correction =
      ((metrics.actualBoundingBoxAscent || 0) -
        (metrics.actualBoundingBoxDescent || 0)) /
      2;
    // Under the first digit of the price.
    context.fillText(
      text,
      (TICK_LENGTH + padding + indent) * hpr,
      top + height / 2 + correction,
    );
  }
}
