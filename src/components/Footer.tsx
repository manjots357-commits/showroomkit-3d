import { useI18n } from '../i18n';

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p>
          {t('footer.a')}
          <a href="https://cybersingh.in" target="_blank" rel="noopener noreferrer">
            Manjot Singh | Cyber Singh Creative Studio
          </a>
        </p>
        <p className="muted">{t('footer.b')}</p>
      </div>
    </footer>
  );
}
