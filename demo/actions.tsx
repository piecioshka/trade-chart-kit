import { useState } from 'react';
import type { TradeChartCore } from '../src/index';
import { TextField, Toggle } from './controls';
import { LAST_TIME } from './data';

/** `YYYY-MM-DD` or `YYYY-MM-DD HH:mm`, read as UTC; null when it is not one. */
export function parseIsoTime(text: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?: (\d{2}):(\d{2}))?$/.exec(
    text.trim(),
  );
  if (!match) return null;
  const [year, month, day, hour, minute] = match
    .slice(1)
    .map((part) => Number(part ?? 0));
  const ms = Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1, hour, minute);
  return Number.isFinite(ms) ? ms / 1000 : null;
}

const today = () => new Date().toISOString().slice(0, 10);

function download(href: string, name: string) {
  const link = document.createElement('a');
  link.href = href;
  link.download = name;
  link.click();
}

function downloadSnapshot(core: TradeChartCore) {
  download(
    core.screenshot().toDataURL('image/png'),
    `trade-chart-kit-${today()}.png`,
  );
}

const csvCell = (value: string | number) =>
  typeof value === 'number' ? String(value) : `"${value.replace(/"/g, '""')}"`;

function exportCsv(core: TradeChartCore) {
  const { header, rows } = core.exportColumns();
  const lines = [header, ...rows].map((row) => row.map(csvCell).join(','));
  const url = URL.createObjectURL(
    new Blob([`${lines.join('\n')}\n`], { type: 'text/csv' }),
  );
  download(url, `trade-chart-kit-${today()}.csv`);
  URL.revokeObjectURL(url);
}

export interface ChartStatus {
  latestVisible: boolean;
  autoScale: boolean;
}

const startDate = (newest = LAST_TIME) =>
  `${new Date(newest * 1000).toISOString().slice(0, 10)} 00:00`;

export function ActionsGroup(props: {
  core: () => TradeChartCore | undefined;
  status: ChartStatus;
  /** The time of the newest market bar: the date field starts with its day. */
  newest: number | undefined;
}) {
  const [when, setWhen] = useState(() => startDate(props.newest));
  const time = parseIsoTime(when);
  const run = (action: (core: TradeChartCore) => void) => () => {
    const core = props.core();
    if (core) action(core);
  };
  return (
    <fieldset className="group">
      <legend className="group__title">Actions</legend>
      <div className="group__buttons">
        <button
          type="button"
          className="button"
          onClick={run((core) => core.scrollToLatest())}
        >
          Scroll to latest
        </button>
        <button
          type="button"
          className="button"
          onClick={run((core) => core.resetView())}
        >
          Reset view
        </button>
      </div>
      <TextField
        label="Date (UTC)"
        value={when}
        placeholder="YYYY-MM-DD HH:mm"
        invalid={time === null}
        onChange={setWhen}
      />
      <div className="group__buttons">
        <button
          type="button"
          className="button"
          disabled={time === null}
          onClick={run((core) => {
            if (time !== null) core.goToTime(time);
          })}
        >
          Go to date
        </button>
        <button
          type="button"
          className="button"
          onClick={run(downloadSnapshot)}
        >
          Download PNG
        </button>
        <button type="button" className="button" onClick={run(exportCsv)}>
          Export CSV
        </button>
      </div>
      <Toggle
        label="Auto scale"
        checked={props.status.autoScale}
        onChange={(on) => props.core()?.setAutoScale(on)}
      />
      <p className="group__status">
        Newest bar in view: {props.status.latestVisible ? 'yes' : 'no'}
      </p>
    </fieldset>
  );
}
