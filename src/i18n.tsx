import { createContext, useContext } from 'react';

export type Lang = 'en' | 'pa';

export const isLang = (v: unknown): v is Lang => v === 'en' || v === 'pa';

const EN = {
  skip: 'Skip to content',
  'nav.sandbox': 'Sandbox',
  'nav.presets': 'Presets',
  'nav.pitch': 'Pitch',
  'nav.code': 'Code',
  'nav.prompts': 'Prompts',
  'nav.qa': 'QA',
  'nav.lang': 'Language',
  'hero.eyebrow': 'Open-source · 100% client-side · English + ਪੰਜਾਬੀ',
  'hero.title.a': 'Close the ',
  'hero.title.b': 'demo-to-deployment gap',
  'hero.title.c': ' for local service websites.',
  'hero.lede':
    'ShowroomKit 3D turns a local business idea into a live 3D website in minutes: pick a Punjab-ready preset, type the shop name, and download a complete bilingual (English + Punjabi) site as a ZIP, ready for Vercel or GitHub Pages. Weather controls, role-split AI prompts and a QA checklist keep the shipped site as good as the pitch.',
  'hero.cta1': 'Open the 3D Sandbox',
  'hero.cta2': 'Build a Client Pitch',
  'hero.gap1.t': 'Context drift',
  'hero.gap1.b': 'AI-built demos slowly stop matching the approved layout, timing and breakpoints.',
  'hero.gap2.t': 'Generic messaging',
  'hero.gap2.b': 'Copy that could belong to any business erodes trust for local service clients.',
  'hero.gap3.t': 'Template UX',
  'hero.gap3.b': 'Sites that still feel like a theme: flat depth, weak hierarchy, slow loads.',
  'presets.eyebrow': '02 · Industry Presets',
  'presets.title': 'High-Trust Local Service Niches',
  'presets.lede':
    'Twelve presets, including Punjab-ready ones. One click updates the scene accent, hero headline, service tags, trust pills and every exported prompt. All copy is generic sample text; swap in your client’s verified details.',
  'preset.apply': 'Apply preset',
  'preset.active': 'Active preset',
  'preset.services': 'services',
  'preset.trust': 'trust signals',
  'pitch.eyebrow': '03 · Pitch Builder',
  'pitch.title': 'Live Client Pitch & Layout',
  'pitch.lede':
    'Type the prospect’s details and pick a page structure. The wireframe, the sandbox overlay, the prompts and the starter code all update as you type. Empty fields use generic placeholders.',
  'pitch.details': 'Pitch Details',
  'pitch.note': 'Saved in this browser only. Nothing is uploaded. Use details the client has shared with you for the pitch.',
  'pitch.reset': 'Reset Pitch',
  'field.businessName': 'Business Name',
  'field.region': 'City / Region',
  'field.service': 'Primary Service',
  'field.cta': 'CTA Label',
  'field.phone': 'Phone / WhatsApp',
  'export.eyebrow': '04 · Starter Code',
  'export.title': 'Starter Website Code Exporter',
  'export.lede':
    'Download a complete, deployable static site (ZIP) or copy the Vite + React starter files. Both are pre-filled with the current preset, weather mode, 3D values, pitch and layout.',
  'export.zip': 'Download Site (ZIP)',
  'export.zipBusy': 'Building ZIP…',
  'export.preview': 'Preview Site',
  'export.previewBusy': 'Opening…',
  'export.siteError': 'The site could not be built. Reload this page and try again.',
  'export.popupBlocked': 'Your browser blocked the preview tab. Allow pop-ups for this page, then try again.',
  'export.zipHint':
    'The ZIP is a finished bilingual site (English + ਪੰਜਾਬੀ) with a 3D hero, services, WhatsApp / call / Maps buttons, a low-bandwidth fallback and local-business SEO. Unzip, then drag the folder onto Vercel or push it to GitHub Pages.',
  'export.approval': 'Copy Approval JSON',
  'footer.a': 'ShowroomKit 3D · MIT licensed · Built by ',
  'footer.b': 'All sample copy is generic. Replace it with your client’s verified details before launch.',
};

export type Key = keyof typeof EN;

const PA: Record<Key, string> = {
  skip: 'ਸਿੱਧਾ ਮੁੱਖ ਸਮੱਗਰੀ ਤੇ ਜਾਓ',
  'nav.sandbox': 'ਸੈਂਡਬਾਕਸ',
  'nav.presets': 'ਪ੍ਰੀਸੈੱਟ',
  'nav.pitch': 'ਪਿੱਚ',
  'nav.code': 'ਕੋਡ',
  'nav.prompts': 'ਪ੍ਰੋਂਪਟ',
  'nav.qa': 'ਜਾਂਚ',
  'nav.lang': 'ਭਾਸ਼ਾ',
  'hero.eyebrow': 'ਓਪਨ-ਸੋਰਸ · 100% ਕਲਾਇੰਟ-ਸਾਈਡ · English + ਪੰਜਾਬੀ',
  'hero.title.a': 'ਲੋਕਲ ਕਾਰੋਬਾਰਾਂ ਦੀਆਂ ਵੈੱਬਸਾਈਟਾਂ ਲਈ ',
  'hero.title.b': 'ਡੈਮੋ ਤੋਂ ਲਾਈਵ ਤੱਕ ਦਾ ਪਾੜਾ',
  'hero.title.c': ' ਮਿਟਾਓ।',
  'hero.lede':
    'ShowroomKit 3D ਕੁਝ ਮਿੰਟਾਂ ਵਿੱਚ ਇੱਕ ਲੋਕਲ ਕਾਰੋਬਾਰ ਨੂੰ ਲਾਈਵ 3D ਵੈੱਬਸਾਈਟ ਬਣਾ ਦਿੰਦਾ ਹੈ: ਪੰਜਾਬ ਲਈ ਤਿਆਰ ਪ੍ਰੀਸੈੱਟ ਚੁਣੋ, ਦੁਕਾਨ ਦਾ ਨਾਮ ਲਿਖੋ ਅਤੇ ਦੋ-ਭਾਸ਼ਾਈ (ਪੰਜਾਬੀ + English) ਪੂਰੀ ਸਾਈਟ ZIP ਵਿੱਚ ਡਾਊਨਲੋਡ ਕਰੋ, ਜੋ Vercel ਜਾਂ GitHub Pages ਤੇ ਚੜ੍ਹਾਉਣ ਲਈ ਤਿਆਰ ਹੈ।',
  'hero.cta1': '3D ਸੈਂਡਬਾਕਸ ਖੋਲ੍ਹੋ',
  'hero.cta2': 'ਕਲਾਇੰਟ ਪਿੱਚ ਬਣਾਓ',
  'hero.gap1.t': 'ਡਿਜ਼ਾਈਨ ਦਾ ਭਟਕਣਾ',
  'hero.gap1.b': 'AI ਨਾਲ ਬਣੇ ਡੈਮੋ ਹੌਲੀ-ਹੌਲੀ ਮਨਜ਼ੂਰ ਹੋਏ ਲੇਆਉਟ ਅਤੇ ਬ੍ਰੇਕਪੁਆਇੰਟਾਂ ਨਾਲੋਂ ਹਟ ਜਾਂਦੇ ਹਨ।',
  'hero.gap2.t': 'ਆਮ ਜਿਹੀ ਭਾਸ਼ਾ',
  'hero.gap2.b': 'ਜੋ ਲਿਖਤ ਕਿਸੇ ਵੀ ਕਾਰੋਬਾਰ ਤੇ ਢੁੱਕ ਜਾਵੇ, ਉਹ ਲੋਕਲ ਗਾਹਕ ਦਾ ਭਰੋਸਾ ਘਟਾਉਂਦੀ ਹੈ।',
  'hero.gap3.t': 'ਟੈਂਪਲੇਟ ਵਰਗੀ ਦਿੱਖ',
  'hero.gap3.b': 'ਅਜਿਹੀਆਂ ਸਾਈਟਾਂ ਜੋ ਥੀਮ ਵਰਗੀਆਂ ਲੱਗਣ: ਸਮਤਲ ਦਿੱਖ, ਕਮਜ਼ੋਰ ਢਾਂਚਾ, ਹੌਲੀ ਲੋਡ।',
  'presets.eyebrow': '02 · ਕਾਰੋਬਾਰੀ ਪ੍ਰੀਸੈੱਟ',
  'presets.title': 'ਭਰੋਸੇ ਵਾਲੇ ਲੋਕਲ ਕਾਰੋਬਾਰ',
  'presets.lede':
    'ਬਾਰਾਂ ਪ੍ਰੀਸੈੱਟ, ਜਿਨ੍ਹਾਂ ਵਿੱਚ ਪੰਜਾਬ ਲਈ ਤਿਆਰ ਵੀ ਹਨ। ਇੱਕ ਕਲਿੱਕ ਨਾਲ ਰੰਗ, ਮੁੱਖ ਸਿਰਲੇਖ, ਸੇਵਾਵਾਂ, ਭਰੋਸੇ ਦੇ ਨੁਕਤੇ ਅਤੇ ਹਰ ਪ੍ਰੋਂਪਟ ਬਦਲ ਜਾਂਦਾ ਹੈ। ਸਾਰੀ ਲਿਖਤ ਨਮੂਨਾ ਹੈ; ਆਪਣੇ ਕਲਾਇੰਟ ਦੇ ਪੱਕੇ ਵੇਰਵੇ ਪਾਓ।',
  'preset.apply': 'ਪ੍ਰੀਸੈੱਟ ਲਗਾਓ',
  'preset.active': 'ਚਾਲੂ ਪ੍ਰੀਸੈੱਟ',
  'preset.services': 'ਸੇਵਾਵਾਂ',
  'preset.trust': 'ਭਰੋਸੇ ਦੇ ਨੁਕਤੇ',
  'pitch.eyebrow': '03 · ਪਿੱਚ ਬਿਲਡਰ',
  'pitch.title': 'ਲਾਈਵ ਕਲਾਇੰਟ ਪਿੱਚ ਤੇ ਲੇਆਉਟ',
  'pitch.lede':
    'ਗਾਹਕ ਦੇ ਵੇਰਵੇ ਲਿਖੋ ਅਤੇ ਪੰਨੇ ਦਾ ਢਾਂਚਾ ਚੁਣੋ। ਵਾਇਰਫ੍ਰੇਮ, ਸੈਂਡਬਾਕਸ, ਪ੍ਰੋਂਪਟ ਅਤੇ ਸਟਾਰਟਰ ਕੋਡ ਲਿਖਦੇ ਸਾਰ ਬਦਲਦੇ ਹਨ। ਖਾਲੀ ਖਾਨਿਆਂ ਵਿੱਚ ਆਮ ਨਮੂਨਾ ਵਰਤਿਆ ਜਾਂਦਾ ਹੈ।',
  'pitch.details': 'ਪਿੱਚ ਦੇ ਵੇਰਵੇ',
  'pitch.note': 'ਸਿਰਫ਼ ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਸੰਭਾਲਿਆ ਜਾਂਦਾ ਹੈ। ਕੁਝ ਵੀ ਅਪਲੋਡ ਨਹੀਂ ਹੁੰਦਾ। ਉਹੀ ਵੇਰਵੇ ਵਰਤੋ ਜੋ ਕਲਾਇੰਟ ਨੇ ਆਪ ਦਿੱਤੇ ਹੋਣ।',
  'pitch.reset': 'ਪਿੱਚ ਮੁੜ ਸੈੱਟ ਕਰੋ',
  'field.businessName': 'ਕਾਰੋਬਾਰ ਦਾ ਨਾਮ',
  'field.region': 'ਸ਼ਹਿਰ / ਇਲਾਕਾ',
  'field.service': 'ਮੁੱਖ ਸੇਵਾ',
  'field.cta': 'ਬਟਨ ਦੀ ਲਿਖਤ',
  'field.phone': 'ਫ਼ੋਨ / ਵਟਸਐਪ',
  'export.eyebrow': '04 · ਸਟਾਰਟਰ ਕੋਡ',
  'export.title': 'ਵੈੱਬਸਾਈਟ ਕੋਡ ਐਕਸਪੋਰਟਰ',
  'export.lede':
    'ਪੂਰੀ ਤਿਆਰ ਸਟੈਟਿਕ ਸਾਈਟ (ZIP) ਡਾਊਨਲੋਡ ਕਰੋ ਜਾਂ Vite + React ਸਟਾਰਟਰ ਫਾਈਲਾਂ ਕਾਪੀ ਕਰੋ। ਦੋਵੇਂ ਮੌਜੂਦਾ ਪ੍ਰੀਸੈੱਟ, ਮੌਸਮ, 3D ਮੁੱਲਾਂ, ਪਿੱਚ ਅਤੇ ਲੇਆਉਟ ਨਾਲ ਭਰੇ ਹੁੰਦੇ ਹਨ।',
  'export.zip': 'ਸਾਈਟ ਡਾਊਨਲੋਡ ਕਰੋ (ZIP)',
  'export.zipBusy': 'ZIP ਬਣ ਰਹੀ ਹੈ…',
  'export.preview': 'ਸਾਈਟ ਵੇਖੋ',
  'export.previewBusy': 'ਖੁੱਲ੍ਹ ਰਹੀ ਹੈ…',
  'export.siteError': 'ਸਾਈਟ ਨਹੀਂ ਬਣ ਸਕੀ। ਪੰਨਾ ਰੀਲੋਡ ਕਰਕੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
  'export.popupBlocked': 'ਬ੍ਰਾਊਜ਼ਰ ਨੇ ਨਵੀਂ ਟੈਬ ਰੋਕ ਦਿੱਤੀ। ਇਸ ਪੰਨੇ ਲਈ ਪੌਪ-ਅੱਪ ਚਾਲੂ ਕਰਕੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
  'export.zipHint':
    'ZIP ਵਿੱਚ ਪੂਰੀ ਦੋ-ਭਾਸ਼ਾਈ ਸਾਈਟ (ਪੰਜਾਬੀ + English) ਹੈ: 3D ਹੀਰੋ, ਸੇਵਾਵਾਂ, ਵਟਸਐਪ / ਕਾਲ / ਮੈਪ ਬਟਨ, ਘੱਟ ਇੰਟਰਨੈੱਟ ਲਈ ਸਧਾਰਨ ਰੂਪ ਅਤੇ ਲੋਕਲ SEO। ਖੋਲ੍ਹੋ ਅਤੇ ਫੋਲਡਰ Vercel ਤੇ ਸੁੱਟੋ ਜਾਂ GitHub Pages ਤੇ ਚੜ੍ਹਾਓ।',
  'export.approval': 'Approval JSON ਕਾਪੀ ਕਰੋ',
  'footer.a': 'ShowroomKit 3D · MIT ਲਾਇਸੰਸ · ਬਣਾਉਣ ਵਾਲਾ: ',
  'footer.b': 'ਸਾਰੀ ਨਮੂਨਾ ਲਿਖਤ ਆਮ ਹੈ। ਲਾਂਚ ਤੋਂ ਪਹਿਲਾਂ ਕਲਾਇੰਟ ਦੇ ਪੱਕੇ ਵੇਰਵੇ ਪਾਓ।',
};

const DICTS: Record<Lang, Record<Key, string>> = { en: EN, pa: PA };

export interface I18n {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: Key) => string;
}

export const makeT = (lang: Lang) => (key: Key) => DICTS[lang][key] ?? EN[key];

export const I18nContext = createContext<I18n>({ lang: 'en', setLang: () => {}, t: makeT('en') });

export const useI18n = () => useContext(I18nContext);

/** Panel labels that live as English strings in data files, keyed by that English text. */
const PA_UI: Record<string, string> = {
  'Scene Controls': 'ਸੀਨ ਕੰਟਰੋਲ',
  'Atmosphere / Weather': 'ਮਾਹੌਲ / ਮੌਸਮ',
  'Weather mode': 'ਮੌਸਮ ਚੁਣੋ',
  'Fog Only': 'ਸਿਰਫ਼ ਧੁੰਦ',
  'Snowfall': 'ਬਰਫ਼ਬਾਰੀ',
  'Fog + Snow': 'ਧੁੰਦ + ਬਰਫ਼',
  'Clear': 'ਸਾਫ਼',
  'Fog Density': 'ਧੁੰਦ ਦੀ ਸੰਘਣਤਾ',
  'Fog Depth': 'ਧੁੰਦ ਦੀ ਡੂੰਘਾਈ',
  'Snow Density': 'ਬਰਫ਼ ਦੀ ਮਾਤਰਾ',
  'Snow Speed': 'ਬਰਫ਼ ਦੀ ਰਫ਼ਤਾਰ',
  'Materials & Motion': 'ਸਮੱਗਰੀ ਤੇ ਹਰਕਤ',
  'Glass Opacity': 'ਸ਼ੀਸ਼ੇ ਦੀ ਗੂੜ੍ਹਾਈ',
  'Surface Sheen': 'ਸਤ੍ਹਾ ਦੀ ਚਮਕ',
  'Parallax Intensity': 'ਪੈਰਾਲੈਕਸ ਦੀ ਤੀਬਰਤਾ',
  'Particle Count': 'ਕਣਾਂ ਦੀ ਗਿਣਤੀ',
  'Accent Color': 'ਮੁੱਖ ਰੰਗ',
  'Preset accent colors': 'ਪ੍ਰੀਸੈੱਟ ਰੰਗ',
  'Camera': 'ਕੈਮਰਾ',
  'Hero': 'ਮੁੱਖ ਦ੍ਰਿਸ਼',
  'Scroll preview': 'ਸਕਰੋਲ ਝਲਕ',
  'Reset Scene': 'ਸੀਨ ਮੁੜ ਸੈੱਟ ਕਰੋ',
  'Copy Starter Config JSON': 'Config JSON ਕਾਪੀ ਕਰੋ',
  'Copied!': 'ਕਾਪੀ ਹੋ ਗਿਆ!',
  'Copy failed': 'ਕਾਪੀ ਨਹੀਂ ਹੋਇਆ',
  'Starter config copied to clipboard': 'Config ਕਾਪੀ ਹੋ ਗਈ',
  'Reduced motion is on: snow and mist are shown as a still frame.': 'ਘੱਟ ਹਰਕਤ ਚਾਲੂ ਹੈ: ਬਰਫ਼ ਤੇ ਧੁੰਦ ਖੜ੍ਹੀ ਤਸਵੀਰ ਵਜੋਂ ਦਿਖਾਈ ਜਾਂਦੀ ਹੈ।',
  '01 · Live Sandbox': '01 · ਲਾਈਵ ਸੈਂਡਬਾਕਸ',
  '3D Showroom Preview': '3D ਸ਼ੋਅਰੂਮ ਝਲਕ',
  'Quick preset switch': 'ਪ੍ਰੀਸੈੱਟ ਬਦਲੋ',
  'Pick a weather mode, tune fog, snow, glass, parallax and particles in real time, then export the exact values as a starter config for your build.': 'ਮੌਸਮ ਚੁਣੋ, ਧੁੰਦ, ਬਰਫ਼, ਸ਼ੀਸ਼ਾ, ਪੈਰਾਲੈਕਸ ਤੇ ਕਣ ਲਾਈਵ ਬਦਲੋ, ਫਿਰ ਉਹੀ ਮੁੱਲ ਆਪਣੀ ਸਾਈਟ ਲਈ config ਵਜੋਂ ਐਕਸਪੋਰਟ ਕਰੋ।',
  'Used by Fog Only and Fog + Snow': 'ਇਹ ਚਲਾਉਣ ਲਈ ਧੁੰਦ ਵਾਲਾ ਮੌਸਮ ਚੁਣੋ।',
  'Used by Snowfall and Fog + Snow': 'ਇਹ ਚਲਾਉਣ ਲਈ ਧੁੰਦ ਵਾਲਾ ਮੌਸਮ ਚੁਣੋ।',
};

export const useTx = () => {
  const { lang } = useContext(I18nContext);
  return (en: string) => (lang === 'pa' ? PA_UI[en] ?? en : en);
};
