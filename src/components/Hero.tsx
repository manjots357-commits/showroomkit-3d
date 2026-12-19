import { ArrowRight, ClipboardCheck, Layers, Sparkles } from 'lucide-react';
import { useI18n, type Key } from '../i18n';

const GAPS: { icon: typeof Layers; title: Key; body: Key }[] = [
  { icon: Layers, title: 'hero.gap1.t', body: 'hero.gap1.b' },
  { icon: Sparkles, title: 'hero.gap2.t', body: 'hero.gap2.b' },
  { icon: ClipboardCheck, title: 'hero.gap3.t', body: 'hero.gap3.b' },
];

export default function Hero() {
  const { t } = useI18n();
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="container">
        <p className="eyebrow">{t('hero.eyebrow')}</p>
        <h1 id="hero-title" className="hero__title">
          {t('hero.title.a')}
          <span className="text-accent">{t('hero.title.b')}</span>
          {t('hero.title.c')}
        </h1>
        <p className="hero__lede">
          {t('hero.lede')}
        </p>
        <div className="hero__actions">
          <a className="btn btn--primary" href="#sandbox">
            {t('hero.cta1')} <ArrowRight size={18} aria-hidden="true" />
          </a>
          <a className="btn btn--ghost" href="#pitch">
            {t('hero.cta2')}
          </a>
        </div>
        <ul className="gap-grid" aria-label="The three failure points this kit addresses">
          {GAPS.map(({ icon: Icon, title, body }) => (
            <li key={title} className="card gap-card reveal">
              <Icon size={20} className="text-accent" aria-hidden="true" />
              <h2 className="gap-card__title">{t(title)}</h2>
              <p>{t(body)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
