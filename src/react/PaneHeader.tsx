import { CloseIcon, SettingsIcon } from './icons';
import { ActionButton, EyeButton, type LegendRowProps } from './LegendRow';

export interface PaneHeaderProps extends Omit<
  LegendRowProps,
  'variant' | 'color' | 'change'
> {
  /** Index of the indicator pane under the main one, as `data-pane`, for the host's placing. */
  pane?: number;
  /** The pointer is over the pane: the buttons show. */
  hovered?: boolean;
}

/**
 * The name of an indicator pane in its top left corner, with the eye, settings and remove
 * buttons that show while the pointer is over the pane. The host places it (`top`).
 */
export function PaneHeader(props: PaneHeaderProps) {
  const text = props.showParams ? props.fullName : props.name;
  return (
    <div
      className="chart__pane-head"
      data-pane={props.pane}
      data-hovered={props.hovered || undefined}
    >
      <button
        type="button"
        className="chart__pane-name"
        data-testid="pane-name"
        aria-label={props.fullName}
        title={`${props.fullName} · ${props.texts.settings}`}
        onClick={props.onEdit}
      >
        {text}
      </button>
      <span className="chart__pane-actions">
        <EyeButton
          hidden={props.hidden}
          fullName={props.fullName}
          texts={props.texts}
          onToggle={props.onToggle}
        />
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
      </span>
    </div>
  );
}
