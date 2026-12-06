import {
  CHART_TYPES,
  DEFAULT_DISPLAY,
  DEFAULT_FEATURES,
  type ChartDisplay,
  type ChartType,
  type CoreFeatures,
} from '../src/index';
import {
  ColorField,
  NumberField,
  SelectField,
  TextField,
  Toggle,
} from './controls';
import {
  COLOR_FALLBACKS,
  DISPLAY_COLORS,
  DISPLAY_DASHES,
  DISPLAY_NUMBERS,
  DISPLAY_TOGGLES,
  FEATURE_TOGGLES,
  HIGH_LOW_RANGE_OPTIONS,
  LINE_DASHES,
  SCALE_MODES,
  TIMEFRAMES,
  TIME_ZONES,
  keysOf,
  timeframeName,
} from './settings';
import type { Theme } from './theme';

export interface Settings {
  chartTheme: Theme;
  chartType: ChartType;
  timeZone: string;
  timeframe: number;
  precision: number;
  legend: boolean;
  markers: boolean;
  priceLines: boolean;
  priceVisible: boolean;
  features: Partial<CoreFeatures>;
  display: Partial<ChartDisplay>;
}

export type Update = <K extends keyof Settings>(
  key: K,
  value: Settings[K],
) => void;

interface GroupProps {
  settings: Settings;
  update: Update;
}

export function FeaturesGroup({ settings, update }: GroupProps) {
  const features = { ...DEFAULT_FEATURES, ...settings.features };
  const set = <K extends keyof CoreFeatures>(key: K, value: CoreFeatures[K]) =>
    update('features', { ...settings.features, [key]: value });
  return (
    <fieldset className="group">
      <legend className="group__title">Features</legend>
      {keysOf(FEATURE_TOGGLES).map((key) => (
        <Toggle
          key={key}
          label={FEATURE_TOGGLES[key]}
          checked={features[key]}
          onChange={(checked) => set(key, checked)}
        />
      ))}
      <TextField
        label="Watermark text"
        value={features.watermark ?? ''}
        placeholder="None"
        onChange={(text) => set('watermark', text === '' ? null : text)}
      />
    </fieldset>
  );
}

export function DisplayGroup({ settings, update }: GroupProps) {
  const display = { ...DEFAULT_DISPLAY, ...settings.display };
  const set = <K extends keyof ChartDisplay>(key: K, value: ChartDisplay[K]) =>
    update('display', { ...settings.display, [key]: value });
  return (
    <fieldset className="group">
      <legend className="group__title">Display</legend>
      <ThemeSwitch theme={settings.chartTheme} update={update} />
      <SelectField
        label="Price scale"
        value={display.scaleMode}
        options={SCALE_MODES}
        onChange={(mode) => set('scaleMode', mode)}
      />
      <SelectField
        label="High and low range"
        value={display.highLowRange}
        options={HIGH_LOW_RANGE_OPTIONS}
        onChange={(range) => set('highLowRange', range)}
      />
      {keysOf(DISPLAY_TOGGLES).map((key) => (
        <Toggle
          key={key}
          label={DISPLAY_TOGGLES[key]}
          checked={display[key]}
          onChange={(checked) => set(key, checked)}
        />
      ))}
      {keysOf(DISPLAY_NUMBERS).map((key) => (
        <NumberField
          key={key}
          {...DISPLAY_NUMBERS[key]}
          value={display[key]}
          onChange={(value) => set(key, value)}
        />
      ))}
      {keysOf(DISPLAY_DASHES).map((key) => (
        <SelectField
          key={key}
          label={DISPLAY_DASHES[key]}
          value={display[key]}
          options={LINE_DASHES}
          onChange={(dash) => set(key, dash)}
        />
      ))}
      {keysOf(DISPLAY_COLORS).map((key) => (
        <ColorField
          key={key}
          label={DISPLAY_COLORS[key]}
          value={display[key]}
          fallback={COLOR_FALLBACKS[key]}
          onChange={(color) => set(key, color)}
        />
      ))}
    </fieldset>
  );
}

const THEMES: readonly Theme[] = ['light', 'dark'];

/** The chart palette alone; the topbar button switches the page and the chart together. */
function ThemeSwitch({ theme, update }: { theme: Theme; update: Update }) {
  return (
    <div className="control">
      <span className="control__name">Chart theme</span>
      <span className="segmented">
        {THEMES.map((option) => (
          <button
            key={option}
            type="button"
            className="button button--small"
            aria-pressed={theme === option}
            onClick={() => update('chartTheme', option)}
          >
            {option === 'light' ? 'Light' : 'Dark'}
          </button>
        ))}
      </span>
    </div>
  );
}

export function DataGroup({ settings, update }: GroupProps) {
  return (
    <>
      <SelectField
        label="Chart type"
        value={settings.chartType}
        options={CHART_TYPES}
        onChange={(type) => update('chartType', type)}
      />
      <SelectField
        label="Timeframe"
        value={settings.timeframe}
        options={TIMEFRAMES}
        format={timeframeName}
        onChange={(seconds) => update('timeframe', seconds)}
      />
      <NumberField
        label="Precision"
        value={settings.precision}
        min={0}
        max={8}
        onChange={(digits) => update('precision', digits)}
      />
      <SelectField
        label="Time zone"
        value={settings.timeZone}
        options={TIME_ZONES}
        onChange={(zone) => update('timeZone', zone)}
      />
      <Toggle
        label="Legend"
        checked={settings.legend}
        onChange={(on) => update('legend', on)}
      />
      <Toggle
        label="Markers"
        checked={settings.markers}
        onChange={(on) => update('markers', on)}
      />
      <Toggle
        label="Price lines"
        checked={settings.priceLines}
        onChange={(on) => update('priceLines', on)}
      />
    </>
  );
}
