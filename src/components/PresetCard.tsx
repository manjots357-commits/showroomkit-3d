import type { CSSProperties } from 'react';
import { Check } from 'lucide-react';
import type { IndustryPreset } from '../data/presets';
import { useI18n } from '../i18n';

interface Props {
  preset: IndustryPreset;
  active: boolean;
  onSelect: () => void;
}

export default function PresetCard({ preset, active, onSelect }: Props) {
  const { t } = useI18n();
  return (
    <li className={`card preset-card reveal${active ? ' is-active' : ''}`} style={{ '--card-accent': preset.accent } as CSSProperties}>
      <div className="preset-card__head">
        <span className="preset-card__swatch" aria-hidden="true" />
        <h3>{preset.name}</h3>
      </div>
      <p className="preset-card__headline">&ldquo;{preset.headline}&rdquo;</p>
      <ul className="tag-list" aria-label={`${preset.shortName} ${t('preset.services')}`}>
        {preset.serviceTags.map((t) => (
          <li key={t} className="tag">
            {t}
          </li>
        ))}
      </ul>
      <ul className="pill-list" aria-label={`${preset.shortName} ${t('preset.trust')}`}>
        {preset.trustSignals.map((t) => (
          <li key={t} className="pill">
            {t}
          </li>
        ))}
      </ul>
      <button type="button" className={`btn btn--block ${active ? 'btn--primary' : 'btn--ghost'}`} aria-pressed={active} onClick={onSelect}>
        {active ? (
          <>
            <Check size={16} aria-hidden="true" /> {t('preset.active')}
          </>
        ) : (
          t('preset.apply')
        )}
      </button>
    </li>
  );
}
