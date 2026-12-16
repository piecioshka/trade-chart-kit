/*
 * Adapted from the official Lightweight Charts plugin example
 * "user-price-alerts" (github.com/tradingview/lightweight-charts,
 * plugin-examples/src/plugins/user-price-alerts, commit f455d211).
 * Copyright TradingView, Inc. Licensed under the Apache License 2.0 (see
 * LICENSE in this directory). Changes are marked with "Changed:" comments.
 */

interface CrosshairRendererData {
  y: number;
  text: string;
}

interface ShowHoverData {
  /** Text is used for the hover box */
  text: string;
  showHover: true;
  hoverRemove: boolean;
}

interface NoHoverData {
  showHover: false;
}

interface AlertRendererDataBase {
  y: number;
  showHover: boolean;
  text?: string;
  /** Changed: added; the selected alert line is drawn thicker. */
  selected?: boolean;
}

interface CrosshairButtonData {
  hoverColor: string;
  crosshairLabelIcon: Path2D[];
  hovering: boolean;
}

export type AlertRendererData = AlertRendererDataBase &
  (ShowHoverData | NoHoverData);

/** Changed: colors that were hard-coded in the renderers, to follow the theme. */
export interface AlertColors {
  /** Icons and text drawn on the main color (originally #FFFFFF). */
  onMain: string;
  /** Background of the hover label (originally #FFFFFF). */
  labelBackground: string;
  /** Text, frame and cross of the hover label (originally #131722). */
  labelText: string;
  /** Hovered remove button (originally #F0F3FA). */
  removeHover: string;
  /** Divider before the remove button (originally #F1F3FB). */
  divider: string;
  /** Marker at the price scale: the alert color without the line's transparency. */
  marker: string;
  /** The "+" by the price scale, the same as the price label under the pointer. */
  button: string;
  buttonHover: string;
}

export interface IRendererData {
  alerts: AlertRendererData[];
  button: CrosshairButtonData | null;
  color: string;
  crosshair: CrosshairRendererData | null;
  /** Changed: added. */
  colors: AlertColors;
  /** Changed: added; hidden lines leave only the markers on the price scale. */
  linesVisible: boolean;
  /** Changed: added; thickness and dash pattern of the alert lines. */
  lineWidth: number;
  dash: number[];
}
