import { ShieldCheck } from 'lucide-react';
import type { IndustryPreset } from '../data/presets';
import { SECTION_LABELS, serviceList, type LayoutOption, type ResolvedPitch, type SectionId } from '../lib/pitch';
import { getWeather, hasFog, hasSnow, type SceneSettings } from '../lib/sceneConfig';

interface Props {
  preset: IndustryPreset;
  pitch: ResolvedPitch;
  layout: LayoutOption;
  settings: SceneSettings;
}

/** Static stand-in for the 3D stage, tinted by the current weather mode. */
function WireStage({ settings }: { settings: SceneSettings }) {
  const classes = ['wire-stage'];
  if (hasFog(settings.weather)) classes.push('wire-stage--fog');
  if (hasSnow(settings.weather)) classes.push('wire-stage--snow');
  return (
    <div className={classes.join(' ')} aria-hidden="true">
      <span className="wire-stage__monolith" />
      <span className="wire-stage__label">3D · {getWeather(settings.weather).label}</span>
    </div>
  );
}

function WireQuote({ pitch, services }: { pitch: ResolvedPitch; services: string[] }) {
  return (
    <div className="wire-quote" aria-hidden="true">
      <span className="wire-quote__title">{pitch.cta}</span>
      <span className="wire-input">Name</span>
      <span className="wire-input">Email or phone</span>
      <span className="wire-input">{services[0]}</span>
      <span className="wire-btn">{pitch.cta}</span>
    </div>
  );
}

export default function PitchPreview({ preset, pitch, layout, settings }: Props) {
  const services = serviceList(pitch, preset);

  const renderSection = (id: SectionId) => {
    switch (id) {
      case 'hero':
        return (
          <div className="wire-hero">
            <div className="wire-hero__copy">
              <p className="wire-eyebrow">
                {pitch.service} · {pitch.region}
              </p>
              <p className="wire-h1">{preset.headline}</p>
              <p className="wire-text">{preset.subcopy}</p>
              <span className="wire-btn">{pitch.cta}</span>
            </div>
            <WireStage settings={settings} />
          </div>
        );
      case 'trust':
        return (
          <ul className="wire-trust">
            {preset.trustSignals.map((t) => (
              <li key={t}>
                <ShieldCheck size={12} aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        );
      case 'showroom-quote':
        return (
          <div>
            <p className="wire-eyebrow">
              {pitch.service} · {pitch.region}
            </p>
            <p className="wire-h1">{preset.headline}</p>
            <div className="wire-split">
              <WireStage settings={settings} />
              <WireQuote pitch={pitch} services={services} />
            </div>
          </div>
        );
      case 'services':
        return (
          <div>
            <p className="wire-h2">Services in {pitch.region}</p>
            <ul className="wire-services">
              {services.map((s, i) => (
                <li key={s} className={i === 0 ? 'is-primary' : undefined}>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        );
      case 'quote':
        return <WireQuote pitch={pitch} services={services} />;
    }
  };

  return (
    <figure className="card pitch-preview" aria-labelledby="pitch-preview-caption">
      <div className="browser-frame">
        <div className="browser-frame__bar" aria-hidden="true">
          <span className="browser-frame__dots">
            <i />
            <i />
            <i />
          </span>
          <span className="browser-frame__url">{pitch.businessName}</span>
        </div>
        <div className="browser-frame__page">
          <div className="wire-nav">
            <span className="wire-brand">{pitch.businessName}</span>
            <span className="wire-btn wire-btn--sm">{pitch.cta}</span>
          </div>
          {layout.sections.map((id) => (
            <div key={id} className="wire-section">
              <span className="wire-section__label">{SECTION_LABELS[id]}</span>
              {renderSection(id)}
            </div>
          ))}
        </div>
      </div>
      <figcaption id="pitch-preview-caption" className="pitch-preview__caption">
        Wireframe preview: <strong>{layout.name}</strong> for {pitch.businessName}, {pitch.region}. Buttons and fields
        here are illustrations only.
      </figcaption>
    </figure>
  );
}
