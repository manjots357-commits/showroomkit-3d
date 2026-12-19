import { ShieldCheck } from 'lucide-react';
import type { IndustryPreset } from '../data/presets';
import { serviceList, type ResolvedPitch } from '../lib/pitch';

interface Props {
  preset: IndustryPreset;
  pitch: ResolvedPitch;
}

export default function PreviewOverlay({ preset, pitch }: Props) {
  const services = serviceList(pitch, preset);
  return (
    <div className="preview-overlay" aria-live="polite">
      <p className="preview-overlay__badge">
        {pitch.businessName} · {pitch.region}
      </p>
      <h3 className="preview-overlay__headline">{preset.headline}</h3>
      <ul className="tag-list" aria-label="Services">
        {services.map((t, i) => (
          <li key={t} className={i === 0 ? 'tag tag--primary' : 'tag'}>
            {t}
          </li>
        ))}
      </ul>
      <ul className="pill-list" aria-label="Trust signals">
        {preset.trustSignals.map((t) => (
          <li key={t} className="pill">
            <ShieldCheck size={14} aria-hidden="true" />
            {t}
          </li>
        ))}
      </ul>
      <span className="cta-mock" aria-hidden="true">
        {pitch.cta}
      </span>
    </div>
  );
}
