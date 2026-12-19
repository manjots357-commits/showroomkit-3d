import { LayoutTemplate, RotateCcw } from 'lucide-react';
import type { IndustryPreset } from '../data/presets';
import { useI18n, type Key } from '../i18n';
import {
  EMPTY_PITCH,
  LAYOUTS,
  PITCH_FIELDS,
  SECTION_LABELS,
  pitchFallbacks,
  type LayoutId,
  type PitchInputs,
  type ResolvedPitch,
} from '../lib/pitch';
import type { SceneSettings } from '../lib/sceneConfig';
import SectionHeader from './SectionHeader';
import PitchPreview from './PitchPreview';

interface Props {
  preset: IndustryPreset;
  inputs: PitchInputs;
  pitch: ResolvedPitch;
  layoutId: LayoutId;
  settings: SceneSettings;
  onInputsChange: (next: PitchInputs) => void;
  onLayoutChange: (id: LayoutId) => void;
}

export default function PitchSection({
  preset,
  inputs,
  pitch,
  layoutId,
  settings,
  onInputsChange,
  onLayoutChange,
}: Props) {
  const { t } = useI18n();
  const fallbacks = pitchFallbacks(preset);
  const isEmpty = PITCH_FIELDS.every((f) => inputs[f.key] === '');
  const layout = LAYOUTS.find((l) => l.id === layoutId) ?? LAYOUTS[0];

  return (
    <section id="pitch" className="section" aria-labelledby="pitch-title">
      <div className="container">
        <SectionHeader id="pitch-title" eyebrow={t('pitch.eyebrow')} title={t('pitch.title')}>
          {t('pitch.lede')}
        </SectionHeader>

        <div className="pitch reveal">
          <div className="pitch__controls">
            <form className="card pitch-form" onSubmit={(e) => e.preventDefault()} aria-labelledby="pitch-form-title">
              <h3 id="pitch-form-title" className="control-panel__title">
                {t('pitch.details')}
              </h3>
              {PITCH_FIELDS.map((f) => {
                const id = `pitch-${f.key}`;
                return (
                  <div key={f.key} className="field">
                    <label htmlFor={id}>{t(`field.${f.key}` as Key)}</label>
                    <input
                      id={id}
                      type="text"
                      value={inputs[f.key]}
                      placeholder={fallbacks[f.key]}
                      maxLength={f.maxLength}
                      autoComplete={f.autoComplete}
                      spellCheck={f.key !== 'businessName'}
                      onChange={(e) => onInputsChange({ ...inputs, [f.key]: e.target.value })}
                    />
                  </div>
                );
              })}
              <p className="field__note">
                {t('pitch.note')}
              </p>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => onInputsChange(EMPTY_PITCH)}
                disabled={isEmpty}
              >
                <RotateCcw size={16} aria-hidden="true" />
                {t('pitch.reset')}
              </button>
            </form>

            <fieldset className="card layout-picker">
              <legend className="control-panel__title">
                <LayoutTemplate size={17} aria-hidden="true" />
                Section Layout
              </legend>
              {LAYOUTS.map((l) => (
                <label key={l.id} className="layout-option">
                  <input
                    type="radio"
                    name="layout"
                    value={l.id}
                    checked={l.id === layoutId}
                    onChange={() => onLayoutChange(l.id)}
                  />
                  <span className="layout-option__body">
                    <span className="layout-option__name">{l.name}</span>
                    <span className="layout-option__desc">{l.description}</span>
                    <span className="layout-option__sections">
                      {l.sections.map((s) => SECTION_LABELS[s]).join(' → ')}
                    </span>
                  </span>
                </label>
              ))}
            </fieldset>
          </div>

          <PitchPreview preset={preset} pitch={pitch} layout={layout} settings={settings} />
        </div>
      </div>
    </section>
  );
}
