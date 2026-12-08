// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LegendRow, type LegendRowProps } from './LegendRow';
import { PaneHeader } from './PaneHeader';

afterEach(cleanup);

const TEXTS = {
  show: 'Show',
  hide: 'Hide',
  settings: 'Settings',
  remove: 'Remove',
};

const BASE: LegendRowProps = {
  name: 'Line',
  fullName: 'Line 14',
  showParams: true,
  values: [80.5, 1234],
  showValues: true,
  hidden: false,
  texts: TEXTS,
  onToggle: () => undefined,
  onEdit: () => undefined,
  onRemove: () => undefined,
};

const values = (container: HTMLElement) =>
  container.querySelector('.trade-chart-legend__values')?.textContent ?? null;

describe('LegendRow', () => {
  it('shows the full name with the parameters, or the short name', () => {
    const { container, rerender } = render(<LegendRow {...BASE} />);
    const name = container.querySelector('.trade-chart-legend__indicator-name');
    expect(name?.textContent).toBe('Line 14');
    rerender(<LegendRow {...BASE} showParams={false} />);
    expect(name?.textContent).toBe('Line');
    // The buttons always carry the full name.
    expect(name?.getAttribute('aria-label')).toBe('Line 14');
    expect(name?.getAttribute('title')).toBe('Line 14 · Settings');
  });

  it('labels each button with its text and the full name', () => {
    render(<LegendRow {...BASE} />);
    const eye = screen.getByRole('button', { name: 'Hide: Line 14' });
    expect(eye.getAttribute('title')).toBe('Hide');
    expect(eye.getAttribute('aria-pressed')).toBe('false');
    expect(
      screen.getByRole('button', { name: 'Settings: Line 14' }),
    ).not.toBeNull();
    expect(
      screen.getByRole('button', { name: 'Remove: Line 14' }),
    ).not.toBeNull();
  });

  it('gives settings and remove a tooltip only when the caller passes one', () => {
    const { rerender } = render(<LegendRow {...BASE} />);
    const settings = () =>
      screen.getByRole('button', { name: 'Settings: Line 14' });
    const remove = () =>
      screen.getByRole('button', { name: 'Remove: Line 14' });
    expect(settings().hasAttribute('title')).toBe(false);
    expect(remove().hasAttribute('title')).toBe(false);
    rerender(
      <LegendRow
        {...BASE}
        settingsTitle="Settings"
        removeTitle="Remove: Line 14"
      />,
    );
    expect(settings().title).toBe('Settings');
    expect(remove().title).toBe('Remove: Line 14');
  });

  it('formats the values compactly, or as prices with a precision', () => {
    const { container, rerender } = render(<LegendRow {...BASE} />);
    expect(values(container)).toBe('80.50  1.23K');
    rerender(<LegendRow {...BASE} precision={3} />);
    expect(values(container)).toBe('80.500  1234.000');
    rerender(<LegendRow {...BASE} showValues={false} />);
    expect(values(container)).toBeNull();
  });

  it('shows the value text in place of the values', () => {
    const { container } = render(
      <LegendRow {...BASE} valueText="12 trades" showValues={false} />,
    );
    expect(values(container)).toBe('12 trades');
  });

  it('hidden hides the values, presses the eye and marks the name', () => {
    const { container } = render(<LegendRow {...BASE} hidden />);
    expect(values(container)).toBeNull();
    const eye = screen.getByRole('button', { name: 'Show: Line 14' });
    expect(eye.getAttribute('aria-pressed')).toBe('true');
    expect(eye.title).toBe('Show');
    expect(
      container
        .querySelector('.trade-chart-legend__indicator-name')
        ?.hasAttribute('data-hidden'),
    ).toBe(true);
  });

  it('calls the handler of each button', () => {
    const onToggle = vi.fn();
    const onEdit = vi.fn();
    const onRemove = vi.fn();
    render(
      <LegendRow
        {...BASE}
        onToggle={onToggle}
        onEdit={onEdit}
        onRemove={onRemove}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Hide: Line 14' }));
    fireEvent.click(screen.getByRole('button', { name: 'Settings: Line 14' }));
    fireEvent.click(screen.getByRole('button', { name: 'Line 14' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove: Line 14' }));
    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(onEdit).toHaveBeenCalledTimes(2);
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('without an edit handler has a plain name and no settings button', () => {
    const { container } = render(<LegendRow {...BASE} onEdit={undefined} />);
    expect(
      container.querySelector('.trade-chart-legend__indicator-label'),
    ).not.toBeNull();
    expect(screen.queryByRole('button', { name: /^Settings/ })).toBeNull();
  });

  it('the volume row names its button apart from the volume itself', () => {
    const { container } = render(
      <LegendRow {...BASE} variant="volume" name="Vol" fullName="Vol" />,
    );
    const name = container.querySelector('.trade-chart-legend__volume-name');
    expect(name?.getAttribute('aria-label')).toBe('Vol · Settings');
    expect(
      container.querySelector('.trade-chart-legend__indicator-name'),
    ).toBeNull();
  });

  it('the compare row has a swatch, the change and no settings', () => {
    const { container, rerender } = render(
      <LegendRow
        {...BASE}
        variant="compare"
        name="Other"
        fullName="Other"
        color="#ff0000"
        change={-1.5}
        values={undefined}
        onEdit={undefined}
      />,
    );
    expect(
      container
        .querySelector('.trade-chart-legend__swatch circle')
        ?.getAttribute('fill'),
    ).toBe('#ff0000');
    const change = container.querySelector('.trade-chart-legend__change');
    expect(change?.textContent).toBe('-1.50%');
    expect(change?.getAttribute('data-direction')).toBe('down');
    expect(screen.queryByRole('button', { name: /^Settings/ })).toBeNull();
    rerender(
      <LegendRow
        {...BASE}
        variant="compare"
        name="Other"
        fullName="Other"
        color="#ff0000"
        change={-1.5}
        onEdit={undefined}
        hidden
      />,
    );
    expect(container.querySelector('.trade-chart-legend__change')).toBeNull();
  });
});

describe('PaneHeader', () => {
  it('names the pane with the full name and has the row buttons', () => {
    const onToggle = vi.fn();
    const { container } = render(
      <PaneHeader
        {...BASE}
        showParams={false}
        pane={1}
        hovered
        onToggle={onToggle}
      />,
    );
    const head = container.querySelector('.chart__pane-head');
    expect(head?.getAttribute('data-pane')).toBe('1');
    expect(head?.hasAttribute('data-hovered')).toBe(true);
    const name = screen.getByTestId('pane-name');
    expect(name.textContent).toBe('Line');
    expect(name.getAttribute('aria-label')).toBe('Line 14');
    fireEvent.click(screen.getByRole('button', { name: 'Hide: Line 14' }));
    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole('button', { name: 'Settings: Line 14' }),
    ).not.toBeNull();
    expect(
      screen.getByRole('button', { name: 'Remove: Line 14' }),
    ).not.toBeNull();
  });

  it('gives its settings and remove a tooltip only when passed one', () => {
    const { rerender } = render(<PaneHeader {...BASE} />);
    const settings = () =>
      screen.getByRole('button', { name: 'Settings: Line 14' });
    const remove = () =>
      screen.getByRole('button', { name: 'Remove: Line 14' });
    expect(settings().hasAttribute('title')).toBe(false);
    expect(remove().hasAttribute('title')).toBe(false);
    rerender(
      <PaneHeader {...BASE} settingsTitle="Settings" removeTitle="Remove" />,
    );
    expect(settings().title).toBe('Settings');
    expect(remove().title).toBe('Remove');
  });
});
