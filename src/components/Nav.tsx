import { Boxes } from 'lucide-react';
import { useI18n, type Key, type Lang } from '../i18n';

const LINKS: { href: string; key: Key }[] = [
  { href: '#sandbox', key: 'nav.sandbox' },
  { href: '#presets', key: 'nav.presets' },
  { href: '#pitch', key: 'nav.pitch' },
  { href: '#export', key: 'nav.code' },
  { href: '#prompts', key: 'nav.prompts' },
  { href: '#qa', key: 'nav.qa' },
];

const LANGS: { id: Lang; label: string }[] = [
  { id: 'en', label: 'EN' },
  { id: 'pa', label: 'ਪੰਜਾਬੀ' },
];

export default function Nav() {
  const { lang, setLang, t } = useI18n();
  return (
    <header className="nav">
      <div className="container nav__inner">
        <a className="nav__brand" href="#top" aria-label="ShowroomKit 3D, back to top">
          <Boxes size={22} aria-hidden="true" />
          <span>
            ShowroomKit <strong>3D</strong>
          </span>
        </a>
        <nav aria-label="Sections">
          <ul className="nav__links">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href}>{t(l.key)}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="lang-switch" role="group" aria-label={t('nav.lang')}>
          {LANGS.map((l) => (
            <button
              key={l.id}
              type="button"
              className={`lang-switch__btn${lang === l.id ? ' is-active' : ''}`}
              aria-pressed={lang === l.id}
              lang={l.id}
              onClick={() => setLang(l.id)}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
