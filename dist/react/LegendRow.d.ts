import type { ReactNode } from 'react';
import type { ChartTexts } from '../types';
/** The words on a row's buttons. */
export type LegendRowTexts = Pick<ChartTexts['legend'], 'show' | 'hide' | 'settings' | 'remove'>;
export interface LegendRowProps {
    /** Short label, shown while `showParams` is off. */
    name: string;
    /** Name with the parameters; every button carries it in its label. */
    fullName: string;
    showParams: boolean;
    /** Values under the crosshair, one per output. */
    values?: readonly number[];
    /** Shown in place of the values, whatever `showValues` says. */
    valueText?: string;
    showValues: boolean;
    /** The eye is pressed, the name dimmed and no values or change show. */
    hidden: boolean;
    texts: LegendRowTexts;
    onToggle(): void;
    /** Opens the settings; without it the name is plain text and there is no settings button. */
    onEdit?(): void;
    onRemove(): void;
    /** Digits of the values as prices; without it they are compact, like volume. */
    precision?: number;
    /**
     * `volume` names its button apart from the volume itself; `compare` adds the line's swatch
     * and its change. Default `indicator`.
     */
    variant?: 'indicator' | 'volume' | 'compare';
    /** Tooltip of the settings button; none without it. */
    settingsTitle?: string;
    /** Tooltip of the remove button; none without it. */
    removeTitle?: string;
    /** Color of the swatch of a compared line. */
    color?: string;
    /** Percent change of a compared line. */
    change?: number;
}
/** The eye of a row or a pane header: pressed while hidden. */
export declare function EyeButton(props: {
    hidden: boolean;
    fullName: string;
    texts: LegendRowTexts;
    onToggle(): void;
}): import("react").JSX.Element;
/** A settings or remove button, labelled `<text>: <full name>`, with a tooltip when given. */
export declare function ActionButton(props: {
    text: string;
    fullName: string;
    title?: string;
    onClick(): void;
    children: ReactNode;
}): import("react").JSX.Element;
/**
 * One row of the legend's list: an indicator, the volume bars or a compared line, with its
 * name, values, eye, settings and remove buttons.
 */
export declare function LegendRow(props: LegendRowProps): import("react").JSX.Element;
