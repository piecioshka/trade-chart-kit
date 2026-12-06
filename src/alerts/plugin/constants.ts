/*
 * Adapted from the official Lightweight Charts plugin example
 * "user-price-alerts" (github.com/tradingview/lightweight-charts,
 * plugin-examples/src/plugins/user-price-alerts, commit f455d211).
 * Copyright TradingView, Inc. Licensed under the Apache License 2.0 (see
 * LICENSE in this directory). Changes are marked with "Changed:" comments.
 */

export const buttonWidth = 21;
export const buttonHeight = 21;
export const showButtonDistance = 50;
export const borderRadius = 2;
export const iconPadding = 4;
export const clockIconViewBoxSize = 13; // Width
export const iconSize = 13;

// Changed: was 50. As close as a press that grabs the line; once shown, the
// label stays while the pointer is on it, so its × stays in reach.
export const showCentreLabelDistance = 5;
export const averageWidthPerCharacter = 5.81; // doesn't need to be exact, just roughly correct. 12px sans-serif
export const removeButtonWidth = 26;
export const centreLabelHeight = 20;
export const centreLabelInlinePadding = 9;

/** Changed: added; a ring with a plus, filled even-odd, in the 13 px icon box. */
function plusCircleIconPaths(): Path2D[] {
  const ring = new Path2D();
  ring.arc(6.5, 6.5, 6.5, 0, Math.PI * 2);
  ring.arc(6.5, 6.5, 5.3, 0, Math.PI * 2);
  const plus = new Path2D();
  plus.rect(5.9, 3.2, 1.2, 6.6);
  plus.rect(3.2, 5.9, 6.6, 1.2);
  return [ring, plus];
}

/** Changed: the button by the price scale offers an alert or a line, so a plain plus. */
let addIcon: Path2D[] | undefined;

/** Changed: built on first use, because Path2D does not exist on a server. */
export function getAddIconPaths(): Path2D[] {
  addIcon ??= plusCircleIconPaths();
  return addIcon;
}

export const crossViewBoxSize = 10;
const CROSS_PATH_DATA =
  'M9.35359 1.35359C9.11789 1.11789 8.88219 0.882187 8.64648 0.646484L5.00004 4.29293L1.35359 0.646484C1.11791 0.882212 0.882212 1.11791 0.646484 1.35359L4.29293 5.00004L0.646484 8.64648C0.882336 8.88204 1.11804 9.11774 1.35359 9.35359L5.00004 5.70714L8.64648 9.35359C8.88217 9.11788 9.11788 8.88217 9.35359 8.64649L5.70714 5.00004L9.35359 1.35359Z';
let cross: Path2D | undefined;

/** Changed: built on first use, because Path2D does not exist on a server. */
export function getCrossPath(): Path2D {
  cross ??= new Path2D(CROSS_PATH_DATA);
  return cross;
}
