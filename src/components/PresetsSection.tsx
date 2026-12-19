import { PRESETS, localizePreset, type PresetId } from '../data/presets';
import { useI18n } from '../i18n';
import SectionHeader from './SectionHeader';
import PresetCard from './PresetCard';

interface Props {
  activeId: PresetId;
  onSelect: (id: PresetId) => void;
}

export default function PresetsSection({ activeId, onSelect }: Props) {
  const { t, lang } = useI18n();
  return (
    <section id="presets" className="section" aria-labelledby="presets-title">
      <div className="container">
        <SectionHeader id="presets-title" eyebrow={t('presets.eyebrow')} title={t('presets.title')}>
          {t('presets.lede')}
        </SectionHeader>
        <ul className="preset-grid">
          {PRESETS.map((p) => (
            <PresetCard key={p.id} preset={localizePreset(p, lang)} active={p.id === activeId} onSelect={() => onSelect(p.id)} />
          ))}
        </ul>
      </div>
    </section>
  );
}
