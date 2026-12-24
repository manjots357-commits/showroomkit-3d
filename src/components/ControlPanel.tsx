import type { CSSProperties } from 'react';
import { Camera, Check, Cloud, CloudFog, CloudSnow, Copy, RotateCcw, Sun, type LucideIcon } from 'lucide-react';
import { PRESETS } from '../data/presets';
import {
  ATMOSPHERE_SLIDERS,
  MATERIAL_SLIDERS,
  WEATHER_MODES,
  type CameraState,
  type SceneSettings,
  type SliderSpec,
  type WeatherMode,
} from '../lib/sceneConfig';
import { useTx } from '../i18n';
import { useCopyFeedback } from '../hooks/useCopyFeedback';

interface Props {
  settings: SceneSettings;
  camera: CameraState;
  configJSON: string;
  reducedMotion: boolean;
  onChange: (next: SceneSettings) => void;
  onReset: () => void;
  onToggleCamera: () => void;
}

const WEATHER_ICONS: Record<WeatherMode, LucideIcon> = {
  fog: CloudFog,
  snow: CloudSnow,
  'fog-snow': Cloud,
  clear: Sun,
};

function Slider({
  spec,
  settings,
  onChange,
}: {
  spec: SliderSpec;
  settings: SceneSettings;
  onChange: (next: SceneSettings) => void;
}) {
  const tx = useTx();
  const id = `ctrl-${spec.key}`;
  const hintId = `${id}-hint`;
  const value = settings[spec.key];
  const active = spec.activeWhen ? spec.activeWhen(settings.weather) : true;
  return (
    <div className={`control${active ? '' : ' control--inactive'}`}>
      <div className="control__row">
        <label htmlFor={id}>{tx(spec.label)}</label>
        <output htmlFor={id} className="control__value">
          {spec.format(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={spec.min}
        max={spec.max}
        step={spec.step}
        value={value}
        disabled={!active}
        aria-describedby={active ? undefined : hintId}
        style={{ '--fill': `${((value - spec.min) / (spec.max - spec.min)) * 100}%` } as CSSProperties}
        onChange={(e) => onChange({ ...settings, [spec.key]: Number(e.target.value) })}
      />
      {!active && spec.inactiveHint && (
        <p id={hintId} className="control__hint">
          {tx(spec.inactiveHint)}
        </p>
      )}
    </div>
  );
}

export default function ControlPanel({
  settings,
  camera,
  configJSON,
  reducedMotion,
  onChange,
  onReset,
  onToggleCamera,
}: Props) {
  const tx = useTx();
  const { status, copy } = useCopyFeedback();

  return (
    <div className="card control-panel">
      <h3 className="control-panel__title">{tx('Scene Controls')}</h3>

      <fieldset className="control-group">
        <legend className="control-group__title">{tx('Atmosphere / Weather')}</legend>
        <div className="segmented" role="radiogroup" aria-label={tx('Weather mode')}>
          {WEATHER_MODES.map((w) => {
            const Icon = WEATHER_ICONS[w.id];
            return (
              <label key={w.id} className="segmented__option" title={w.hint}>
                <input
                  type="radio"
                  name="weather"
                  value={w.id}
                  checked={settings.weather === w.id}
                  onChange={() => onChange({ ...settings, weather: w.id })}
                />
                <span>
                  <Icon size={15} aria-hidden="true" />
                  {tx(w.label)}
                </span>
              </label>
            );
          })}
        </div>
        {reducedMotion && (
          <p className="control__hint">{tx('Reduced motion is on: snow and mist are shown as a still frame.')}</p>
        )}
        {ATMOSPHERE_SLIDERS.map((s) => (
          <Slider key={s.key} spec={s} settings={settings} onChange={onChange} />
        ))}
      </fieldset>

      <fieldset className="control-group">
        <legend className="control-group__title">{tx('Materials & Motion')}</legend>
        {MATERIAL_SLIDERS.map((s) => (
          <Slider key={s.key} spec={s} settings={settings} onChange={onChange} />
        ))}

        <div className="control">
          <div className="control__row">
            <label htmlFor="ctrl-accent">{tx('Accent Color')}</label>
            <output htmlFor="ctrl-accent" className="control__value">
              {settings.accent.toUpperCase()}
            </output>
          </div>
          <div className="accent-row">
            <input
              id="ctrl-accent"
              type="color"
              value={settings.accent}
              onChange={(e) => onChange({ ...settings, accent: e.target.value })}
            />
            <div className="swatches" role="group" aria-label={tx('Preset accent colors')}>
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="swatch"
                  style={{ background: p.accent }}
                  aria-label={`Use ${p.shortName} accent ${p.accent}`}
                  aria-pressed={settings.accent.toLowerCase() === p.accent.toLowerCase()}
                  onClick={() => onChange({ ...settings, accent: p.accent })}
                />
              ))}
            </div>
          </div>
        </div>
      </fieldset>

      <div className="control-panel__actions">
        <button type="button" className="btn btn--ghost btn--block" onClick={onToggleCamera} aria-pressed={camera === 'scroll'}>
          <Camera size={16} aria-hidden="true" />
          {tx('Camera')}: {tx(camera === 'hero' ? 'Hero' : 'Scroll preview')}
        </button>
        <div className="btn-row">
          <button type="button" className="btn btn--ghost" onClick={onReset}>
            <RotateCcw size={16} aria-hidden="true" />
            {tx('Reset Scene')}
          </button>
          <button type="button" className="btn btn--primary" onClick={() => copy(configJSON)}>
            {status === 'copied' ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
            {tx(status === 'copied' ? 'Copied!' : status === 'error' ? 'Copy failed' : 'Copy Starter Config JSON')}
          </button>
        </div>
        <p className="sr-only" aria-live="polite">
          {status === 'copied' ? tx('Starter config copied to clipboard') : ''}
        </p>
      </div>
    </div>
  );
}
