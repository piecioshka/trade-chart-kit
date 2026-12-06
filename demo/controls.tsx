import { useId, type ReactNode } from 'react';

/**
 * One row of the panel: the name on the left (cut with an ellipsis), the control on the right.
 * The label points at the control by id, so a select's name is not mixed with its options.
 */
function Row(props: { label: string; children(id: string): ReactNode }) {
  const id = useId();
  return (
    <div className="control">
      <label className="control__name" htmlFor={id} title={props.label}>
        {props.label}
      </label>
      {props.children(id)}
    </div>
  );
}

export function Toggle(props: {
  label: string;
  checked: boolean;
  onChange(checked: boolean): void;
}) {
  return (
    <Row label={props.label}>
      {(id) => (
        <input
          id={id}
          type="checkbox"
          className="control__checkbox"
          checked={props.checked}
          onChange={(event) => props.onChange(event.target.checked)}
        />
      )}
    </Row>
  );
}

export function NumberField(props: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange(value: number): void;
}) {
  return (
    <Row label={props.label}>
      {(id) => (
        <input
          id={id}
          type="number"
          className="control__input control__input--number"
          value={props.value}
          min={props.min}
          max={props.max}
          step={props.step ?? 1}
          onChange={(event) => {
            const value = event.target.valueAsNumber;
            if (Number.isFinite(value)) props.onChange(value);
          }}
        />
      )}
    </Row>
  );
}

export function TextField(props: {
  label: string;
  value: string;
  placeholder?: string;
  invalid?: boolean;
  onChange(value: string): void;
}) {
  return (
    <Row label={props.label}>
      {(id) => (
        <input
          id={id}
          type="text"
          className="control__input"
          value={props.value}
          placeholder={props.placeholder}
          aria-invalid={props.invalid ? true : undefined}
          onChange={(event) => props.onChange(event.target.value)}
        />
      )}
    </Row>
  );
}

/** A select over a fixed list; the chosen string is matched back to its option. */
export function SelectField<T extends string | number>(props: {
  label: string;
  value: T;
  options: readonly T[];
  format?(option: T): string;
  onChange(value: T): void;
}) {
  const format = props.format ?? String;
  return (
    <Row label={props.label}>
      {(id) => (
        <select
          id={id}
          className="select"
          value={String(props.value)}
          onChange={(event) => {
            const next = props.options.find(
              (option) => String(option) === event.target.value,
            );
            if (next !== undefined) props.onChange(next);
          }}
        >
          {props.options.map((option) => (
            <option key={String(option)} value={String(option)}>
              {format(option)}
            </option>
          ))}
        </select>
      )}
    </Row>
  );
}

/** A color that can also follow the theme (`null`). */
export function ColorField(props: {
  label: string;
  value: string | null;
  fallback: string;
  onChange(value: string | null): void;
}) {
  const custom = props.value !== null;
  return (
    <div className="control">
      <span className="control__name" title={props.label}>
        {props.label}
      </span>
      <span className="control__pair">
        <label className="control__inline">
          <input
            type="checkbox"
            className="control__checkbox"
            checked={!custom}
            aria-label={`${props.label}: follow the theme`}
            onChange={(event) =>
              props.onChange(event.target.checked ? null : props.fallback)
            }
          />
          <span className="control__hint">Theme</span>
        </label>
        <input
          type="color"
          className="control__color"
          value={props.value ?? props.fallback}
          disabled={!custom}
          aria-label={props.label}
          onChange={(event) => props.onChange(event.target.value)}
        />
      </span>
    </div>
  );
}
