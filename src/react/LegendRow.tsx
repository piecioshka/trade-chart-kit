import type { ReactNode } from 'react';
import { formatPercent, formatVolume } from '../math/format';
import type { ChartTexts } from '../types';
import { CloseIcon, EyeIcon, EyeOffIcon, SettingsIcon } from './icons';

/** The words on a row's buttons. */
export type LegendRowTexts = Pick<
  ChartTexts['legend'],
  'show' | 'hide' | 'settings' | 'remove'
>;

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
export function EyeButton(props: {
  hidden: boolean;
  fullName: string;
  texts: LegendRowTexts;
  onToggle(): void;
}) {
  const text = props.hidden ? props.texts.show : props.texts.hide;
  return (
    <button
      type="button"
      className="legend__action legend__eye"
      aria-pressed={props.hidden}
      aria-label={`${text}: ${props.fullName}`}
      title={text}
      onClick={props.onToggle}
    >
      {props.hidden ? <EyeOffIcon /> : <EyeIcon />}
    </button>
  );
}

/** A settings or remove button, labelled `<text>: <full name>`, with a tooltip when given. */
export function ActionButton(props: {
  text: string;
  fullName: string;
  title?: string;
  onClick(): void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className="legend__action"
      aria-label={`${props.text}: ${props.fullName}`}
      title={props.title}
      onClick={props.onClick}
    >
      {props.children}
    </button>
  );
}

function formatValues(values: readonly number[], precision?: number): string {
  return values
    .map((value) =>
      precision === undefined ? formatVolume(value) : value.toFixed(precision),
    )
    .join('  ');
}

function Name(props: LegendRowProps) {
  const text = props.showParams ? props.fullName : props.name;
  const hidden = props.hidden || undefined;
  if (!props.onEdit)
    return (
      <span className="legend__indicator-label" data-hidden={hidden}>
        {text}
      </span>
    );
  const title = `${props.fullName} · ${props.texts.settings}`;
  const volume = props.variant === 'volume';
  return (
    <button
      type="button"
      className={volume ? 'legend__volume-name' : 'legend__indicator-name'}
      data-hidden={hidden}
      // The volume row's name is not the bare word, which the host's menu may use.
      aria-label={volume ? title : props.fullName}
      title={title}
      onClick={props.onEdit}
    >
      {text}
    </button>
  );
}

function Values(props: LegendRowProps) {
  if (props.valueText !== undefined)
    return <span className="legend__values">{props.valueText}</span>;
  if (props.hidden || !props.showValues || !props.values?.length) return null;
  return (
    <span className="legend__values">
      {formatValues(props.values, props.precision)}
    </span>
  );
}

function Change({ change }: { change: number }) {
  return (
    <b
      className="legend__values legend__change"
      data-direction={change >= 0 ? 'up' : 'down'}
    >
      {formatPercent(change)}
    </b>
  );
}

/**
 * One row of the legend's list: an indicator, the volume bars or a compared line, with its
 * name, values, eye, settings and remove buttons.
 */
export function LegendRow(props: LegendRowProps) {
  const compare = props.variant === 'compare';
  return (
    <li
      className={
        compare ? 'legend__indicator legend__compare' : 'legend__indicator'
      }
      data-testid={compare ? 'compare-row' : undefined}
    >
      {props.color !== undefined && (
        <svg
          className="legend__swatch"
          width="10"
          height="10"
          viewBox="0 0 10 10"
          aria-hidden="true"
        >
          <circle cx="5" cy="5" r="5" fill={props.color} />
        </svg>
      )}
      <Name {...props} />
      <EyeButton
        hidden={props.hidden}
        fullName={props.fullName}
        texts={props.texts}
        onToggle={props.onToggle}
      />
      <Values {...props} />
      {props.change !== undefined && !props.hidden && (
        <Change change={props.change} />
      )}
      {props.onEdit && (
        <ActionButton
          text={props.texts.settings}
          fullName={props.fullName}
          title={props.settingsTitle}
          onClick={props.onEdit}
        >
          <SettingsIcon />
        </ActionButton>
      )}
      <ActionButton
        text={props.texts.remove}
        fullName={props.fullName}
        title={props.removeTitle}
        onClick={props.onRemove}
      >
        <CloseIcon />
      </ActionButton>
    </li>
  );
}
