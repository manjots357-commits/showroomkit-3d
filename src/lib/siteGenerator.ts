import { getPreset, localizePreset, type IndustryPreset } from '../data/presets';
import type { Lang } from '../i18n';
import type { BuildContext } from './handoff';
import { fileSlug } from './handoff';
import { pitchFallbacks, serviceList, PLACEHOLDER_PHONE, type ResolvedPitch } from './pitch';
import { toSceneConfig } from './sceneConfig';
import type { SiteFont } from './siteRuntime';
import type { SiteConfig } from '../site-runtime/types';
import { createZip, type ZipEntry } from './zip';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** JSON that is safe inside a <script> element. */
const safeJson = (v: unknown, space?: number) => JSON.stringify(v, null, space).replace(/</g, '\\u003c');

const UI = {
  en: {
    services: 'Services',
    collection: 'Collection',
    trust: 'Why customers trust us',
    contact: 'Contact',
    call: 'Call now',
    whatsapp: 'WhatsApp',
    maps: 'Open in Maps',
    placeholder: 'Placeholder phone number: replace it before launch.',
    skip: 'Skip to content',
    lite: 'Low-bandwidth mode (no 3D)',
    hint: 'Move the light. Click for a flick.',
    price: '[Price]',
    reviews: 'What customers say',
    review: '[Google review, word for word]',
    reviewer: '[Reviewer’s name]',
    area: 'Area',
    hours: 'Hours',
    hoursValue: '[Opening hours]',
    find: 'Find us',
    message: 'Message',
    formName: 'Your name',
    formService: 'What do you need?',
    formMessage: 'Details',
    formSend: 'Send on WhatsApp',
    formNote: 'Opens WhatsApp with your message written out. This site stores nothing.',
    noWebgl: 'This browser cannot show 3D, so you are seeing the plain version. Turning on hardware acceleration in the browser settings usually fixes it.',
    noLoad: 'The 3D file scene.js did not load. Keep it in the same folder as index.html.',
    noError: 'The 3D stage stopped working on this device, so you are seeing the plain version. Reload to try again.',
  },
  pa: {
    services: 'ਸੇਵਾਵਾਂ',
    collection: 'ਕਲੈਕਸ਼ਨ',
    trust: 'ਗਾਹਕ ਸਾਡੇ ਤੇ ਭਰੋਸਾ ਕਿਉਂ ਕਰਦੇ ਹਨ',
    contact: 'ਸੰਪਰਕ',
    call: 'ਹੁਣੇ ਕਾਲ ਕਰੋ',
    whatsapp: 'ਵਟਸਐਪ',
    maps: 'ਨਕਸ਼ੇ ਵਿੱਚ ਖੋਲ੍ਹੋ',
    placeholder: 'ਇਹ ਨਮੂਨਾ ਫ਼ੋਨ ਨੰਬਰ ਹੈ: ਲਾਂਚ ਤੋਂ ਪਹਿਲਾਂ ਬਦਲੋ।',
    skip: 'ਸਮੱਗਰੀ ਤੇ ਜਾਓ',
    lite: 'ਘੱਟ ਡਾਟਾ ਮੋਡ (3D ਬੰਦ)',
    hint: 'ਰੋਸ਼ਨੀ ਹਿਲਾਓ। ਝਟਕਾ ਦੇਣ ਲਈ ਕਲਿੱਕ ਕਰੋ।',
    price: '[ਕੀਮਤ]',
    reviews: 'ਗਾਹਕ ਕੀ ਕਹਿੰਦੇ ਹਨ',
    review: '[Google ਰਿਵਿਊ, ਹੂ-ਬ-ਹੂ]',
    reviewer: '[ਰਿਵਿਊ ਦੇਣ ਵਾਲੇ ਦਾ ਨਾਂ]',
    area: 'ਇਲਾਕਾ',
    hours: 'ਸਮਾਂ',
    hoursValue: '[ਖੁੱਲ੍ਹਣ ਦਾ ਸਮਾਂ]',
    find: 'ਸਾਡਾ ਪਤਾ',
    message: 'ਸੁਨੇਹਾ',
    formName: 'ਤੁਹਾਡਾ ਨਾਂ',
    formService: 'ਤੁਹਾਨੂੰ ਕੀ ਚਾਹੀਦਾ ਹੈ?',
    formMessage: 'ਵੇਰਵਾ',
    formSend: 'ਵਟਸਐਪ ਤੇ ਭੇਜੋ',
    formNote: 'ਤੁਹਾਡਾ ਸੁਨੇਹਾ ਵਟਸਐਪ ਵਿੱਚ ਖੁੱਲ੍ਹੇਗਾ। ਇਹ ਸਾਈਟ ਕੁਝ ਨਹੀਂ ਸਾਂਭਦੀ।',
    noWebgl: 'ਇਹ ਬ੍ਰਾਊਜ਼ਰ 3D ਨਹੀਂ ਵਿਖਾ ਸਕਦਾ, ਇਸ ਲਈ ਸਾਦਾ ਰੂਪ ਦਿਸ ਰਿਹਾ ਹੈ। ਬ੍ਰਾਊਜ਼ਰ ਦੀ ਸੈਟਿੰਗ ਵਿੱਚ hardware acceleration ਚਾਲੂ ਕਰਨ ਨਾਲ ਆਮ ਤੌਰ ਤੇ ਠੀਕ ਹੋ ਜਾਂਦਾ ਹੈ।',
    noLoad: '3D ਵਾਲੀ ਫਾਈਲ scene.js ਨਹੀਂ ਖੁੱਲ੍ਹੀ। ਇਸਨੂੰ index.html ਵਾਲੇ ਫੋਲਡਰ ਵਿੱਚ ਹੀ ਰੱਖੋ।',
    noError: 'ਇਸ ਡਿਵਾਈਸ ਤੇ 3D ਰੁਕ ਗਿਆ, ਇਸ ਲਈ ਸਾਦਾ ਰੂਪ ਦਿਸ ਰਿਹਾ ਹੈ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਲਈ ਪੰਨਾ ਰੀਲੋਡ ਕਰੋ।',
  },
} as const;

interface SideCopy {
  name: string;
  region: string;
  service: string;
  headline: string;
  subcopy: string;
  cta: string;
  services: string[];
  trust: string[];
}

/** Resolves one language side. Typed pitch fields win; untouched ones use that language's preset copy. */
function sideCopy(ctx: BuildContext, preset: IndustryPreset): SideCopy {
  const typedFallback = pitchFallbacks(ctx.preset);
  const langFallback = pitchFallbacks(preset);
  const pick =(k: keyof ResolvedPitch) => (ctx.pitch[k] === typedFallback[k] ? langFallback[k] : ctx.pitch[k]);
  const pitch: ResolvedPitch = {
    businessName: pick('businessName'),
    region: pick('region'),
    service: pick('service'),
    cta: pick('cta'),
    phone: ctx.pitch.phone,
  };
  return {
    name: pitch.businessName,
    region: pitch.region,
    service: pitch.service,
    headline: preset.headline,
    subcopy: preset.subcopy,
    cta: pitch.cta,
    services: serviceList(pitch, preset),
    trust: preset.trustSignals,
  };
}

const bi = (en: string, pa: string) =>
  `<span class="l-en" lang="en">${esc(en)}</span><span class="l-pa" lang="pa">${esc(pa)}</span>`;

/** Static garment silhouette used as the boutique hero when WebGL or the 3D scene is unavailable. */
const GARMENT_SVG = '<div class="stage__garment"><svg viewBox="0 0 120 200" aria-hidden="true" focusable="false"><path d="M50 12Q60 22 70 12L78 30L70 40L72 52Q92 60 100 100L114 186Q80 194 60 194Q40 194 6 186L20 100Q28 60 48 52L50 40L42 30Z" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="1.5"/><path d="M14 176Q60 186 106 176" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 3"/></svg></div>';

function hexToRgb(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return '56, 189, 248';
  const n = parseInt(m[1], 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

/** Two-column service rows and the gallery show the real props again, close up: "prop,yaw,zoom,height 0-1". */
const STRIPS = ['1,0.35,1.9,0.9', '0,0.4,1.9,0.9', '2,-0.45,1.9,0.9', '1,-0.7,2.5,0.7'];
const GALLERY = ['0,0.45,1,0.5', '1,-0.35,1,0.5', '2,-0.5,1,0.5'];

function buildIndexHtml(ctx: BuildContext, lang: Lang): string {
  const base = getPreset(ctx.preset.id);
  const en = sideCopy(ctx, localizePreset(base, 'en'));
  const pa = sideCopy(ctx, localizePreset(base, 'pa'));
  const phone = ctx.pitch.phone;
  const dialable = phone.replace(/[^\d+]/g, '');
  const waNumber = dialable.replace(/\D/g, '');
  const mapsUrl = `https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(`${en.name} ${en.region}`)}`;
  const isPlaceholderPhone = phone === PLACEHOLDER_PHONE;
  const wantsQuote = ctx.layout.sections.some((s) => s.includes('quote'));
  const isBoutique = ctx.preset.id === 'clothing-boutique';
  const listTitle = isBoutique ? bi(UI.en.collection, UI.pa.collection) : bi(UI.en.services, UI.pa.services);
  const t = (k: keyof typeof UI.en) => bi(UI.en[k], UI.pa[k]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: en.name,
    description: en.subcopy,
    areaServed: en.region,
    telephone: dialable,
    makesOffer: en.services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s } })),
  };
  const config: SiteConfig = {
    preset: ctx.preset.id,
    accent: ctx.settings.accent,
    name: { en: en.name, pa: pa.name },
    scene: toSceneConfig(ctx.settings, ctx.camera),
  };

  const rows = en.services
    .map(
      (s, i) => `<li class="row" data-reveal>
            <h3>${bi(s, pa.services[i] ?? s)}</h3>
            <canvas class="row__strip" data-snap="${STRIPS[i % STRIPS.length]}" width="560" height="240" aria-hidden="true"></canvas>
            <span class="row__price">${t('price')}</span>
          </li>`,
    )
    .join('\n          ');

  return `<!doctype html>
<html lang="${lang}" data-lang="${lang}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(en.name)} · ${esc(en.region)}</title>
    <meta name="description" content="${esc(en.subcopy)}" />
    <meta name="theme-color" content="#0b0a0c" />
    <link rel="icon" href="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="${ctx.settings.accent}"/></svg>`)}" />
    <link rel="stylesheet" href="styles.css" />
    <script type="application/ld+json">
${safeJson(jsonLd, 2)}
    </script>
    <script type="application/json" id="site-config">${safeJson(config)}</script>
    <script defer src="site.js"></script>
  </head>
  <body>
    <a class="skip" href="#main">${t('skip')}</a>
    <header class="top">
      <a class="top__brand" href="#main">${bi(en.name, pa.name)}</a>
      <nav class="top__nav" aria-label="Sections">
        <a href="#services">${listTitle}</a>
        <a href="#contact">${t('contact')}</a>
        <a class="top__phone" href="tel:${esc(dialable)}">${esc(phone)}</a>
      </nav>
      <div class="top__tools">
        <div class="lang" role="group" aria-label="Language">
          <button type="button" data-set-lang="en" lang="en">EN</button>
          <button type="button" data-set-lang="pa" lang="pa">ਪੰਜਾਬੀ</button>
        </div>
      </div>
    </header>
    <main id="main">
      <section class="hero">
        <div id="stage" class="stage" aria-hidden="true">
          <div class="stage__fallback"></div>
          ${isBoutique ? GARMENT_SVG : ''}
        </div>
        <h1 class="hero__name">${bi(en.name, pa.name)}</h1>
        <div class="hero__foot">
          <div class="hero__say">
            <p class="hero__region">${bi(en.region, pa.region)}</p>
            <p class="hero__line">${bi(en.headline, pa.headline)}</p>
          </div>
          <div class="hero__do">
            <p class="hero__hint">${t('hint')}</p>
            <div class="actions">
              ${isBoutique
                ? `<a class="btn btn--primary" href="#services">${bi(en.cta, pa.cta)}</a>
              <a class="btn" href="tel:${esc(dialable)}">${t('call')}</a>`
                : `<a class="btn btn--primary" href="tel:${esc(dialable)}">${t('call')}</a>`}
              <a class="btn" href="https://wa.me/${esc(waNumber)}" target="_blank" rel="noopener">${t('whatsapp')}</a>
            </div>
          </div>
        </div>
      </section>
      <p id="stage-status" class="status" role="status" hidden>
        <span data-for="webgl">${t('noWebgl')}</span>
        <span data-for="load">${t('noLoad')}</span>
        <span data-for="error">${t('noError')}</span>
      </p>
      <section class="intro">
        <p class="intro__text" data-reveal>${bi(en.subcopy, pa.subcopy)}</p>
      </section>
      <section class="services" id="services" aria-labelledby="services-title">
        <h2 id="services-title">${listTitle}</h2>
        <ul class="rows">
          ${rows}
        </ul>
      </section>
      <div class="gallery" aria-hidden="true">
        ${GALLERY.map((s) => `<div class="gallery__item" data-reveal><canvas data-snap="${s}" width="760" height="1000"></canvas></div>`).join('\n        ')}
      </div>
      <section class="trust" aria-labelledby="trust-title">
        <h2 id="trust-title">${t('trust')}</h2>
        <ul>${en.trust.map((s, i) => `<li data-reveal>${bi(s, pa.trust[i] ?? s)}</li>`).join('')}</ul>
      </section>
      <!-- Paste real Google reviews here, word for word, or delete this section. -->
      <section class="reviews" aria-labelledby="reviews-title">
        <h2 id="reviews-title">${t('reviews')}</h2>
        <div class="reviews__list">
          ${[0, 1].map(() => `<figure data-reveal><blockquote>${t('review')}</blockquote><figcaption>${t('reviewer')}</figcaption></figure>`).join('\n          ')}
        </div>
      </section>${
        wantsQuote
          ? `
      <section class="quote" id="quote" aria-labelledby="quote-title">
        <h2 id="quote-title">${bi(en.cta, pa.cta)}</h2>
        <form data-wa="${esc(waNumber)}">
          <label>${t('formName')}<input name="name" autocomplete="name" required maxlength="80" /></label>
          <label>${t('formService')}<select name="service">${en.services
            .map((s, i) => `<option value="${esc(s)}">${esc(s === (pa.services[i] ?? s) ? s : `${s} / ${pa.services[i]}`)}</option>`)
            .join('')}</select></label>
          <label class="quote__wide">${t('formMessage')}<textarea name="message" rows="4" maxlength="600"></textarea></label>
          <button type="submit" class="btn btn--primary">${t('formSend')}</button>
          <p class="note">${t('formNote')}</p>
        </form>
      </section>`
          : ''
      }
      <section class="contact" id="contact" aria-labelledby="contact-title">
        <h2 id="contact-title">${t('contact')}</h2>
        <a class="contact__phone" href="tel:${esc(dialable)}">${esc(phone)}</a>
        ${isPlaceholderPhone ? `<p class="note">${t('placeholder')}</p>` : ''}
        <dl>
          <div><dt>${t('area')}</dt><dd>${bi(en.region, pa.region)}</dd></div>
          <div><dt>${t('hours')}</dt><dd>${t('hoursValue')}</dd></div>
          <div><dt>${t('find')}</dt><dd><a href="${mapsUrl}" rel="noopener" target="_blank">${t('maps')}</a></dd></div>
          <div><dt>${t('message')}</dt><dd><a href="https://wa.me/${esc(waNumber)}" rel="noopener" target="_blank">${t('whatsapp')}</a></dd></div>
        </dl>
      </section>
    </main>
    <footer class="foot">
      <small>${bi(`${en.name} · ${en.region}`, `${pa.name} · ${pa.region}`)}</small>
      <button type="button" id="lite" aria-pressed="false">${t('lite')}</button>
    </footer>
  </body>
</html>
`;
}

/** Black or white, whichever reads better on the accent. */
function inkOn(hex: string): string {
  const [r, g, b] = hexToRgb(hex)
    .split(', ')
    .map((v) => Number(v) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? '#0b0a0c' : '#ffffff';
}

const fontFace = (f: SiteFont, src: string) =>
  `@font-face { font-family: '${f.family}'; font-weight: ${f.weight}; font-style: normal; font-display: swap; src: url('${src}') format('woff2'); unicode-range: ${f.range}; }`;

function buildCss(ctx: BuildContext, fontFaces: string): string {
  const accent = ctx.settings.accent;
  return `${fontFaces}
:root {
  --accent: ${accent};
  --accent-rgb: ${hexToRgb(accent)};
  --on-accent: ${inkOn(accent)};
  --bg: #0b0a0c;
  --bg: color-mix(in srgb, var(--accent) 5%, #08080a);
  --text: #cfcac4;
  --heading: #f6f1ea;
  --quiet: #a39d96;
  --line: rgba(246, 241, 234, .16);
  --serif: 'Bodoni Moda', 'Noto Sans Gurmukhi', 'Nirmala UI', Georgia, serif;
  --sans: 'DM Sans', 'Noto Sans Gurmukhi', 'Nirmala UI', system-ui, sans-serif;
  --pad: clamp(1.25rem, 4.5vw, 4.5rem);
  --gap: clamp(5rem, 13vw, 11rem);
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; background: var(--bg); color-scheme: dark; }
body { margin: 0; background: var(--bg); color: var(--text); font: 400 1.0625rem/1.6 var(--sans); overflow-x: clip; }
html[data-lang='en'] .l-pa, html[data-lang='pa'] .l-en { display: none; }
h1, h2, h3 { margin: 0; color: var(--heading); font-family: var(--serif); font-weight: 600; text-wrap: balance; }
h1, h2, h3, .hero__line, .intro__text, blockquote { letter-spacing: -.015em; }
html[data-lang='pa'] :is(h1, h2, h3, .hero__line, .intro__text, blockquote) { letter-spacing: 0; line-height: 1.35; }
h2 { font-size: clamp(1.5rem, 2.6vw, 2.25rem); line-height: 1.15; }
a { color: inherit; }
ul { list-style: none; margin: 0; padding: 0; }
button { font: inherit; cursor: pointer; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 4px; }
.skip { position: absolute; left: -999px; z-index: 10; }
.skip:focus { left: 1rem; top: 1rem; padding: .6rem 1rem; background: var(--accent); color: var(--on-accent); }

.top { position: absolute; z-index: 3; inset: 0 0 auto; display: flex; align-items: center; justify-content: flex-end; gap: clamp(1rem, 2.4vw, 2.25rem); padding: 1.4rem var(--pad); font-size: .95rem; color: var(--heading); }
.top a { text-decoration: none; }
.top a:hover, .contact dd a:hover { color: var(--accent); }
.top__brand { margin-right: auto; font-weight: 600; }
.top__nav { display: flex; gap: clamp(1rem, 2.4vw, 2.25rem); }
.lang { display: inline-flex; gap: .25rem; }
.lang button { min-height: 2.75rem; padding: 0 .5rem; border: 0; background: none; color: inherit; opacity: .8; }
.lang button[aria-pressed='true'] { opacity: 1; text-decoration: underline; text-decoration-color: var(--accent); text-underline-offset: .4em; text-decoration-thickness: 2px; }

.hero { position: relative; min-height: 100vh; min-height: 100svh; display: flex; flex-direction: column; justify-content: flex-end; overflow: hidden; isolation: isolate; }
.stage { position: absolute; inset: 0; z-index: -1; }
.stage canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; touch-action: pan-y; }
.stage::after { content: ''; position: absolute; inset: auto 0 0; height: 46%; background: linear-gradient(transparent, var(--bg)); pointer-events: none; }
.stage__fallback { position: absolute; inset: 0; background:
  radial-gradient(60% 70% at 50% 34%, rgba(var(--accent-rgb), .34), transparent 70%),
  repeating-linear-gradient(90deg, rgba(0, 0, 0, .5) 0, rgba(var(--accent-rgb), .12) 3.2vw, rgba(0, 0, 0, .45) 6.4vw); }
.stage__garment { position: absolute; left: 50%; top: 46%; width: min(30vmin, 280px); transform: translate(-50%, -50%); color: var(--accent); opacity: .5; }
.stage__garment svg { width: 100%; height: auto; display: block; }
.stage--live .stage__garment, .stage--live .stage__fallback { display: none; }
.hero__name { position: relative; margin: auto 0; padding: 6rem var(--pad) 2rem; font-size: clamp(3.2rem, 13vw, 12rem); line-height: .95; text-align: center; overflow-wrap: break-word; }
.is-3d .hero__name { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.hero__foot { position: relative; display: flex; align-items: flex-end; justify-content: space-between; gap: 2rem clamp(2rem, 6vw, 6rem); padding: 0 var(--pad) clamp(1.75rem, 4vh, 3rem); }
.hero__region { margin: 0 0 .5rem; color: var(--heading); }
.hero__line { margin: 0; max-width: 20em; color: var(--heading); font: 600 clamp(1.5rem, 2.7vw, 2.4rem)/1.15 var(--serif); text-wrap: balance; }
.hero__do { flex: none; display: grid; justify-items: end; gap: .9rem; }
.hero__hint { margin: 0; font-size: .95rem; visibility: hidden; }
.is-3d .hero__hint { visibility: visible; }
.actions { display: flex; flex-wrap: wrap; gap: .75rem; }
.btn { display: inline-flex; align-items: center; justify-content: center; min-height: 3rem; padding: .7rem 1.5rem; border: 1px solid rgba(246, 241, 234, .45); border-radius: 999px; background: rgba(8, 8, 10, .35); color: var(--heading); font-weight: 600; text-decoration: none; transition: background-color .2s, border-color .2s, color .2s; }
.btn:hover { border-color: var(--heading); background: var(--heading); color: #0b0a0c; }
.btn--primary { border-color: var(--accent); background: var(--accent); color: var(--on-accent); }
.status { margin: 0; padding: .9rem var(--pad); border-block: 1px solid var(--line); font-size: .95rem; }
.status span[data-for] { display: none; }
.status[data-reason='webgl'] [data-for='webgl'], .status[data-reason='load'] [data-for='load'], .status[data-reason='error'] [data-for='error'] { display: inline; }

.intro { padding: var(--gap) var(--pad); }
.intro__text { margin: 0; max-width: 24em; color: var(--heading); font: 600 clamp(1.7rem, 4vw, 3.4rem)/1.18 var(--serif); text-wrap: pretty; }
.services { padding: 0 var(--pad) var(--gap); }
.rows { margin-top: clamp(1.5rem, 3vw, 2.5rem); border-bottom: 1px solid var(--line); }
.row { display: grid; grid-template-columns: minmax(0, 1fr) clamp(9rem, 20vw, 17.5rem) 6.5rem; align-items: center; gap: clamp(1rem, 3vw, 3rem); min-height: clamp(6rem, 11vw, 9.5rem); border-top: 1px solid var(--line); }
.row h3 { padding: 1rem 0; font-size: clamp(1.9rem, 5.2vw, 4.75rem); line-height: 1.02; transition: transform .5s cubic-bezier(.2, .7, .2, 1); }
.row__strip { display: block; width: 100%; height: clamp(5rem, 8.6vw, 7.5rem); object-fit: cover; visibility: hidden; }
.has-snaps .row__strip { visibility: visible; }
.row__price { text-align: right; white-space: nowrap; }
@media (hover: hover) and (prefers-reduced-motion: no-preference) { .row:hover h3 { transform: translateX(.25em); } }
.gallery { display: none; grid-template-columns: 1fr 1.25fr 1fr; align-items: start; gap: clamp(.6rem, 1.4vw, 1.25rem); padding-bottom: var(--gap); }
.has-snaps .gallery { display: grid; }
.gallery canvas { display: block; width: 100%; height: auto; }
.gallery__item:nth-child(1) { margin-top: clamp(2rem, 8vw, 8rem); }
.gallery__item:nth-child(3) { margin-top: clamp(1rem, 4vw, 4rem); }
.trust { padding: 0 var(--pad) var(--gap); }
.trust ul { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(1.5rem, 3.5vw, 3.5rem) clamp(2rem, 6vw, 6rem); margin-top: clamp(2rem, 4vw, 3.5rem); }
.trust li { color: var(--heading); font: 600 clamp(1.4rem, 2.9vw, 2.6rem)/1.2 var(--serif); }
.reviews { padding: clamp(4rem, 9vw, 8rem) var(--pad); background: var(--accent); color: var(--on-accent); }
.reviews h2, .reviews blockquote { color: inherit; }
.reviews__list { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5rem clamp(2rem, 6vw, 6rem); margin-top: clamp(1.5rem, 3vw, 2.5rem); }
.reviews figure { margin: 0; }
.reviews blockquote { margin: 0 0 1rem; font: 600 clamp(1.5rem, 3vw, 2.6rem)/1.2 var(--serif); }
.quote { padding: var(--gap) var(--pad) 0; }
.quote h2 { font-size: clamp(2rem, 5vw, 4.25rem); }
.quote form { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; max-width: 56rem; margin-top: 2.5rem; }
.quote label { display: grid; gap: .5rem; color: var(--heading); }
.quote__wide, .quote .note { grid-column: 1 / -1; }
.quote input, .quote select, .quote textarea { width: 100%; min-height: 3rem; padding: .75rem 1rem; border: 1px solid rgba(246, 241, 234, .4); border-radius: 4px; background: rgba(246, 241, 234, .05); color: var(--heading); font: inherit; }
.quote option { background: #15141a; }
.quote button { justify-self: start; }
.contact { padding: var(--gap) var(--pad); }
.contact__phone { display: block; width: fit-content; max-width: 100%; margin-top: 1rem; color: var(--accent); font: 600 clamp(2.1rem, 10vw, 9.5rem)/1 var(--serif); font-variant-numeric: lining-nums; letter-spacing: -.03em; text-decoration: none; }
.contact__phone:hover { color: var(--heading); }
.note { margin: 1rem 0 0; color: var(--quiet); font-size: .95rem; }
.contact dl { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5rem; margin: clamp(2.5rem, 6vw, 5rem) 0 0; }
.contact dt { color: var(--quiet); font-size: .95rem; }
.contact dd { margin: .25rem 0 0; color: var(--heading); font-size: 1.15rem; }
.contact dd a { text-underline-offset: .3em; }
.foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; padding: 1.25rem var(--pad); border-top: 1px solid var(--line); }
.foot button { min-height: 2.75rem; padding: 0 1rem; border: 1px solid var(--line); border-radius: 999px; background: none; color: var(--text); font-size: .95rem; }
.foot button[aria-pressed='true'] { border-color: var(--accent); color: var(--heading); }

.can-reveal [data-reveal] { opacity: 0; transform: translateY(1.5rem); }
.can-reveal [data-reveal].is-in { opacity: 1; transform: none; transition: opacity .8s, transform .9s cubic-bezier(.2, .7, .2, 1); }

/* Hover and scroll motion. Only transform, opacity and colour change, so it stays smooth on phones. */
.intro__text, .row h3, .trust li { text-wrap: balance; }
.services h2, .trust h2, .contact h2 { display: flex; align-items: center; gap: 1rem; }
.services h2::before, .trust h2::before, .contact h2::before { content: ''; width: 2.5rem; height: 2px; flex: none; background: var(--accent); }
.trust li { padding-top: 1rem; border-top: 1px solid var(--line); }
.row { transition: border-color .4s; }
.row h3 { transition: transform .5s cubic-bezier(.2, .7, .2, 1), color .3s; }
.row__strip, .gallery canvas { border-radius: 10px; }
.row__strip, .gallery__item { transition: transform .6s cubic-bezier(.2, .7, .2, 1), filter .6s; }
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .row:hover { border-top-color: var(--accent); }
  .row:hover h3 { color: var(--accent); }
  .row:hover .row__strip { transform: scale(1.04); filter: brightness(1.12); }
  .gallery__item:hover { transform: translateY(-.6rem); filter: brightness(1.1); }
  .btn { transition: background-color .2s, border-color .2s, color .2s, transform .25s, box-shadow .25s; }
  .btn:hover { transform: translateY(-2px); box-shadow: 0 .8rem 1.6rem -.8rem var(--accent); }
}
.can-reveal .row[data-reveal]:nth-child(2), .can-reveal li[data-reveal]:nth-child(2) { transition-delay: .08s; }
.can-reveal .row[data-reveal]:nth-child(3), .can-reveal li[data-reveal]:nth-child(3) { transition-delay: .16s; }
.can-reveal .row[data-reveal]:nth-child(4), .can-reveal li[data-reveal]:nth-child(4) { transition-delay: .24s; }

@media (max-width: 760px) {
  .top { padding-block: .75rem; }
  .top__nav a { display: none; }
  .top__brand { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .top__nav { margin-right: auto; }
  .hero__foot { flex-direction: column; align-items: stretch; gap: 1.25rem; padding-bottom: 1.5rem; }
  .hero__do { justify-items: stretch; }
  .actions { display: grid; grid-template-columns: 1fr 1fr; gap: .6rem; }
  .actions .btn--primary, .actions .btn:last-child:nth-child(even) { grid-column: 1 / -1; }
  .btn { min-height: 2.75rem; }
  .row { grid-template-columns: minmax(0, 1fr) auto; padding: 1.25rem 0; }
  .row h3 { padding: 0; font-size: clamp(1.9rem, 9vw, 2.8rem); }
  .row__strip { grid-row: 2; grid-column: 1 / -1; height: auto; aspect-ratio: 7 / 3; display: none; }
  .has-snaps .row__strip { display: block; }
  .gallery { grid-template-columns: 1fr 1fr; }
  .gallery__item:nth-child(3) { display: none; }
  .trust ul, .reviews__list, .quote form { grid-template-columns: 1fr; }
  .contact dl { grid-template-columns: 1fr 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  * { transition: none !important; }
}
`;
}

function buildReadme(ctx: BuildContext, slug: string): string {
  return `# ${ctx.pitch.businessName}

Static bilingual (English / ਪੰਜਾਬੀ) website made with ShowroomKit 3D.

Double-click \`index.html\` to see it. It needs no server, no build step and no internet connection.

- \`index.html\`: all content, both languages, JSON-LD \`LocalBusiness\` schema.
- \`styles.css\`: plain CSS.
- \`site.js\`: language, low-bandwidth mode, WhatsApp form.
- \`scene.js\`: the 3D stage (includes three.js, see \`licences/\`). Loaded only when 3D is on.
- \`fonts/\`: the fonts the page uses, with their licences in \`licences/\`.
- \`vercel.json\`, \`.nojekyll\`: ready for Vercel or GitHub Pages.

## Before launch
1. Replace the placeholder details (name, region, phone) with details your client has verified.
2. Search \`index.html\` for \`[\` and fill in or remove every placeholder: prices, opening hours and reviews. Use real Google reviews word for word, or delete that section.
3. Open the page on a phone as well as a computer.

## 3D
- Weather, fog, snow, glass and particle values are in the \`site-config\` block near the top of \`index.html\`.
- 3D stays off on Save-Data / 2G connections until the visitor turns it on. Visitors who prefer reduced motion get a still 3D picture. If a device cannot show 3D, the page says so and shows a plain stage.

Folder name suggestion: \`${slug}\`.
`;
}

const VERCEL_JSON = `{
  "cleanUrls": true,
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
      ]
    }
  ]
}
`;

/** Files of the exported site, ready to open by double-click or to deploy as they are. */
export async function buildSiteFiles(ctx: BuildContext, lang: Lang): Promise<ZipEntry[]> {
  const rt = await import('./siteRuntime');
  const slug = fileSlug(ctx);
  const faces = rt.FONTS.map((f) => fontFace(f, `fonts/${f.file}`)).join('\n');
  return [
    { path: `${slug}/index.html`, content: buildIndexHtml(ctx, lang) },
    { path: `${slug}/styles.css`, content: buildCss(ctx, faces) },
    { path: `${slug}/site.js`, content: rt.siteJs },
    { path: `${slug}/scene.js`, content: rt.sceneJs },
    ...rt.FONTS.map((f) => ({ path: `${slug}/fonts/${f.file}`, content: rt.dataUrlBytes(f.dataUrl) })),
    ...rt.LICENCES.map((l) => ({ path: `${slug}/licences/${l.file}`, content: l.text })),
    { path: `${slug}/vercel.json`, content: VERCEL_JSON },
    { path: `${slug}/.nojekyll`, content: '' },
    { path: `${slug}/README.md`, content: buildReadme(ctx, slug) },
  ];
}

export async function buildSiteZip(ctx: BuildContext, lang: Lang): Promise<{ filename: string; data: Uint8Array }> {
  return { filename: `${fileSlug(ctx)}-site.zip`, data: createZip(await buildSiteFiles(ctx, lang)) };
}

/** The same site as one self-contained page, for looking at it before downloading. */
export async function buildSitePreview(ctx: BuildContext, lang: Lang): Promise<string> {
  const rt = await import('./siteRuntime');
  const css = buildCss(ctx, rt.FONTS.map((f) => fontFace(f, f.dataUrl)).join('\n'));
  const inline = (js: string) => `<script>${js.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--')}</script>`;
  // Replacer functions, so that "$" in the inlined code is taken literally.
  return buildIndexHtml(ctx, lang)
    .replace('<link rel="stylesheet" href="styles.css" />', () => `<style>${css}</style>`)
    .replace('<script defer src="site.js"></script>', '')
    .replace('</body>', () => `${inline(rt.sceneJs)}${inline(rt.siteJs)}</body>`);
}
