import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Check, Copy, Download, Eye, FileJson, Globe } from 'lucide-react';
import { buildStarterFiles } from '../lib/starterCode';
import { fileSlug, toApprovalJSON, type BuildContext } from '../lib/handoff';
import { downloadBinaryFile, downloadTextFile } from '../lib/download';
import { buildSitePreview, buildSiteZip } from '../lib/siteGenerator';
import { useI18n } from '../i18n';
import { useCopyFeedback } from '../hooks/useCopyFeedback';
import SectionHeader from './SectionHeader';

interface Tab {
  id: string;
  name: string;
  path: string;
  mime: string;
  content: string;
  download: string;
}

const copyLabel = (status: 'idle' | 'copied' | 'error', idle: string) =>
  status === 'copied' ? 'Copied!' : status === 'error' ? 'Copy failed' : idle;

export default function StarterCodeSection({ ctx }: { ctx: BuildContext }) {
  const { t, lang } = useI18n();
  const [busy, setBusy] = useState<'zip' | 'preview' | null>(null);
  const [siteError, setSiteError] = useState<'export.siteError' | 'export.popupBlocked' | null>(null);
  const downloadSite = async () => {
    setBusy('zip');
    setSiteError(null);
    try {
      const { filename, data } = await buildSiteZip(ctx, lang);
      downloadBinaryFile(filename, data, 'application/zip');
    } catch (err) {
      console.error(err);
      setSiteError('export.siteError');
    } finally {
      setBusy(null);
    }
  };
  const previewSite = async () => {
    setSiteError(null);
    // Opened inside the click itself: a window opened after the await would be blocked as a pop-up.
    const win = window.open('', '_blank');
    if (!win) {
      setSiteError('export.popupBlocked');
      return;
    }
    setBusy('preview');
    try {
      const html = await buildSitePreview(ctx, lang);
      const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
      win.location.replace(url);
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      console.error(err);
      win.close();
      setSiteError('export.siteError');
    } finally {
      setBusy(null);
    }
  };
  const approvalJSON = useMemo(() => toApprovalJSON(ctx), [ctx]);
  const tabs = useMemo<Tab[]>(() => {
    const slug = fileSlug(ctx);
    return [
      ...buildStarterFiles(ctx).map((f) => ({ ...f, download: f.name })),
      {
        id: 'approval-json',
        name: 'approval.json',
        path: 'approval.json (handoff, not part of the site)',
        mime: 'application/json;charset=utf-8',
        content: approvalJSON,
        download: `${slug}-approval.json`,
      },
    ];
  }, [ctx, approvalJSON]);

  const [activeId, setActiveId] = useState(tabs[0].id);
  const active = tabs.find((tb) => tb.id === activeId) ?? tabs[0];
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const fileCopy = useCopyFeedback();
  const approvalCopy = useCopyFeedback();

  // Roving focus with arrow keys, per the WAI-ARIA tabs pattern.
  const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = -1;
    if (e.key === 'ArrowRight') next = (index + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next < 0) return;
    e.preventDefault();
    setActiveId(tabs[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <section id="export" className="section" aria-labelledby="export-title">
      <div className="container">
        <SectionHeader
          id="export-title"
          eyebrow={t('export.eyebrow')}
          title={t('export.title')}
          actions={
            <div className="btn-row">
            <button type="button" className="btn btn--primary" onClick={downloadSite} disabled={busy !== null}>
              <Globe size={16} aria-hidden="true" />
              {busy === 'zip' ? t('export.zipBusy') : t('export.zip')}
            </button>
            <button type="button" className="btn btn--ghost" onClick={previewSite} disabled={busy !== null}>
              <Eye size={16} aria-hidden="true" />
              {busy === 'preview' ? t('export.previewBusy') : t('export.preview')}
            </button>
            <button type="button" className="btn btn--primary" onClick={() => approvalCopy.copy(approvalJSON)}>
              {approvalCopy.status === 'copied' ? (
                <Check size={16} aria-hidden="true" />
              ) : (
                <FileJson size={16} aria-hidden="true" />
              )}
              {copyLabel(approvalCopy.status, t('export.approval'))}
            </button>
            </div>
          }
        >
          {t('export.lede')} {t('export.zipHint')}
        </SectionHeader>
        {siteError && <p role="alert">{t(siteError)}</p>}

        <div className="card code-export reveal">
          <div className="code-export__bar">
            <div className="tabs" role="tablist" aria-label="Starter files">
              {tabs.map((tb, i) => (
                <button
                  key={tb.id}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  id={`tab-${tb.id}`}
                  type="button"
                  role="tab"
                  className="tab"
                  aria-selected={tb.id === active.id}
                  aria-controls="code-panel"
                  tabIndex={tb.id === active.id ? 0 : -1}
                  onClick={() => setActiveId(tb.id)}
                  onKeyDown={(e) => onTabKeyDown(e, i)}
                >
                  {tb.name}
                </button>
              ))}
            </div>
            <div className="btn-row">
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => fileCopy.copy(active.content)}>
                {fileCopy.status === 'copied' ? (
                  <Check size={15} aria-hidden="true" />
                ) : (
                  <Copy size={15} aria-hidden="true" />
                )}
                {copyLabel(fileCopy.status, `Copy ${active.name}`)}
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => downloadTextFile(active.download, active.content, active.mime)}
              >
                <Download size={15} aria-hidden="true" />
                Download
              </button>
            </div>
          </div>
          <p className="code-export__path">
            Save as <code>{active.path}</code>
          </p>
          <pre
            id="code-panel"
            className="code-export__body"
            role="tabpanel"
            aria-labelledby={`tab-${active.id}`}
            tabIndex={0}
          >
            <code>{active.content}</code>
          </pre>
          <p className="sr-only" aria-live="polite">
            {fileCopy.status === 'copied' ? `${active.name} copied to clipboard` : ''}
            {approvalCopy.status === 'copied' ? 'Approval JSON copied to clipboard' : ''}
          </p>
        </div>
      </div>
    </section>
  );
}
