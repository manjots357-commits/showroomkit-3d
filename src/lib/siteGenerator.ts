import { getPreset, localizePreset, type IndustryPreset } from '../data/presets';
import type { Lang } from '../i18n';
import type { BuildContext } from './handoff';
import { fileSlug } from './handoff';
import { pitchFallbacks, serviceList, PLACEHOLDER_PHONE, type ResolvedPitch } from './pitch';
import { THEME, toSceneConfig } from './sceneConfig';
import { createZip, type ZipEntry } from './zip';

const THREE_VERSION = '0.187.0';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** JSON that is safe inside a <script> element. */
const safeJson = (v: unknown, space?: number) => JSON.stringify(v, null, space).replace(/</g, '\\u003c');

const UI = {
  en: {
    services: 'Services',
    trust: 'Why customers trust us',
    contact: 'Contact',
    call: 'Call now',
    whatsapp: 'WhatsApp',
    maps: 'Open in Maps',
    placeholder: 'Placeholder phone number: replace it before launch.',
    skip: 'Skip to content',
    lite: 'Low-bandwidth mode (no 3D)',
    liteOn: '3D is off',
  },
  pa: {
    services: 'ਸੇਵਾਵਾਂ',
    trust: 'ਗਾਹਕ ਸਾਡੇ ਤੇ ਭਰੋਸਾ ਕਿਉਂ ਕਰਦੇ ਹਨ',
    contact: 'ਸੰਪਰਕ',
    call: 'ਹੁਣੇ ਕਾਲ ਕਰੋ',
    whatsapp: 'ਵਟਸਐਪ',
    maps: 'ਨਕਸ਼ੇ ਵਿੱਚ ਖੋਲ੍ਹੋ',
    placeholder: 'ਇਹ ਨਮੂਨਾ ਫ਼ੋਨ ਨੰਬਰ ਹੈ: ਲਾਂਚ ਤੋਂ ਪਹਿਲਾਂ ਬਦਲੋ।',
    skip: 'ਸਮੱਗਰੀ ਤੇ ਜਾਓ',
    lite: 'ਘੱਟ ਡਾਟਾ ਮੋਡ (3D ਬੰਦ)',
    liteOn: '3D ਬੰਦ ਹੈ',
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
  const pick = (k: keyof ResolvedPitch) => (ctx.pitch[k] === typedFallback[k] ? langFallback[k] : ctx.pitch[k]);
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

function hexToRgb(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return '56, 189, 248';
  const n = parseInt(m[1], 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

function buildIndexHtml(ctx: BuildContext, lang: Lang): string {
  const base = getPreset(ctx.preset.id);
  const en = sideCopy(ctx, localizePreset(base, 'en'));
  const pa = sideCopy(ctx, localizePreset(base, 'pa'));
  const phone = ctx.pitch.phone;
  const dialable = phone.replace(/[^\d+]/g, '');
  const waNumber = dialable.replace(/\D/g, '');
  const mapsQuery = encodeURIComponent(`${en.name} ${en.region}`);
  const isPlaceholderPhone = phone === PLACEHOLDER_PHONE;
  const wantsQuote = ctx.layout.sections.some((s) => s.includes('quote'));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: en.name,
    description: en.subcopy,
    areaServed: en.region,
    telephone: dialable,
    makesOffer: en.services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s } })),
  };

  const list = (items: string[], itemsPa: string[], cls: string) =>
    `<ul class="${cls}">${items.map((t, i) => `<li>${bi(t, itemsPa[i] ?? t)}</li>`).join('')}</ul>`;

  return `<!doctype html>
<html lang="${lang}" data-lang="${lang}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(en.name)} · ${esc(en.region)}</title>
    <meta name="description" content="${esc(en.subcopy)}" />
    <meta name="theme-color" content="${esc(THEME.background)}" />
    <link rel="stylesheet" href="styles.css" />
    <script type="application/ld+json">
${safeJson(jsonLd, 2)}
    </script>
  </head>
  <body>
    <a class="skip" href="#main">${bi(UI.en.skip, UI.pa.skip)}</a>
    <header class="top">
      <strong class="brand">${bi(en.name, pa.name)}</strong>
      <div class="top__tools">
        <button type="button" id="lite" aria-pressed="false">${bi(UI.en.lite, UI.pa.lite)}</button>
        <div class="lang" role="group" aria-label="Language">
          <button type="button" data-set-lang="en" lang="en">EN</button>
          <button type="button" data-set-lang="pa" lang="pa">ਪੰਜਾਬੀ</button>
        </div>
      </div>
    </header>
    <main id="main">
      <section class="hero">
        <div id="stage" class="stage" aria-hidden="true"><div class="stage__monolith"></div></div>
        <div class="hero__copy">
          <p class="eyebrow">${bi(en.region, pa.region)}</p>
          <h1>${bi(en.headline, pa.headline)}</h1>
          <p class="lede">${bi(en.subcopy, pa.subcopy)}</p>
          <div class="actions">
            <a class="btn btn--primary" href="tel:${esc(dialable)}">${bi(UI.en.call, UI.pa.call)}</a>
            <a class="btn" href="https://wa.me/${esc(waNumber)}" rel="noopener">${bi(UI.en.whatsapp, UI.pa.whatsapp)}</a>
            <a class="btn" href="https://www.google.com/maps/search/?api=1&amp;query=${mapsQuery}" rel="noopener" target="_blank">${bi(UI.en.maps, UI.pa.maps)}</a>
          </div>
        </div>
      </section>
      <section class="band" aria-labelledby="services-title">
        <h2 id="services-title">${bi(UI.en.services, UI.pa.services)}</h2>
        ${list(en.services, pa.services, 'cards')}
      </section>
      <section class="band" aria-labelledby="trust-title">
        <h2 id="trust-title">${bi(UI.en.trust, UI.pa.trust)}</h2>
        ${list(en.trust, pa.trust, 'pills')}
      </section>
      <section class="band" id="${wantsQuote ? 'quote' : 'contact'}" aria-labelledby="contact-title">
        <h2 id="contact-title">${bi(UI.en.contact, UI.pa.contact)}</h2>
        <p class="lede">${bi(en.cta, pa.cta)}</p>
        <p><a class="phone" href="tel:${esc(dialable)}">${esc(phone)}</a></p>
        ${isPlaceholderPhone ? `<p class="note">${bi(UI.en.placeholder, UI.pa.placeholder)}</p>` : ''}
      </section>
    </main>
    <footer class="foot"><small>${bi(`${en.name} · ${en.region}`, `${pa.name} · ${pa.region}`)}</small></footer>
    <script type="module" src="main.js"></script>
  </body>
</html>
`;
}

function buildCss(ctx: BuildContext): string {
  const accent = ctx.settings.accent;
  return `:root {
  --bg: ${THEME.background};
  --surface: ${THEME.surface};
  --border: ${THEME.border};
  --text: ${THEME.text};
  --heading: ${THEME.heading};
  --accent: ${accent};
  --accent-rgb: ${hexToRgb(accent)};
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans Gurmukhi', 'Nirmala UI', 'Raavi', 'Gurmukhi MN', Arial, sans-serif;
  line-height: 1.6;
}
html[data-lang='en'] .l-pa, html[data-lang='pa'] .l-en { display: none; }
.skip { position: absolute; left: -999px; }
.skip:focus { left: 1rem; top: 1rem; background: var(--accent); color: #06121c; padding: .5rem 1rem; border-radius: 8px; z-index: 10; }
.top { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: .9rem clamp(1rem, 4vw, 3rem); border-bottom: 1px solid var(--border); flex-wrap: wrap; }
.brand { color: var(--heading); }
.top__tools { display: flex; gap: .75rem; align-items: center; }
button { font: inherit; cursor: pointer; }
.top button { background: transparent; color: var(--text); border: 1px solid var(--border); border-radius: 999px; padding: .3rem .8rem; font-size: .85rem; }
.top button:hover, .top button[aria-pressed='true'] { border-color: var(--accent); color: var(--heading); }
.lang { display: inline-flex; gap: .25rem; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.hero { position: relative; min-height: 78vh; display: grid; align-items: center; overflow: hidden; }
.stage { position: absolute; inset: 0; }
.stage canvas { width: 100%; height: 100%; display: block; }
.stage__monolith { position: absolute; left: 70%; top: 50%; width: 14vmin; height: 32vmin; transform: translate(-50%, -50%); border: 1px solid var(--accent); background: linear-gradient(160deg, rgba(var(--accent-rgb), .22), rgba(255, 255, 255, .03)); border-radius: 6px; box-shadow: 0 0 60px rgba(var(--accent-rgb), .25); }
.stage--live .stage__monolith { display: none; }
.hero__copy { position: relative; padding: clamp(1.5rem, 6vw, 5rem); max-width: 46rem; }
.eyebrow { color: var(--accent); text-transform: uppercase; letter-spacing: .12em; font-size: .8rem; margin: 0 0 .5rem; }
h1 { color: var(--heading); font-size: clamp(2rem, 5.5vw, 3.8rem); line-height: 1.12; margin: 0 0 1rem; }
h2 { color: var(--heading); margin: 0 0 1rem; }
.lede { font-size: 1.1rem; max-width: 40rem; }
.actions { display: flex; gap: .75rem; flex-wrap: wrap; margin-top: 1.5rem; }
.btn { display: inline-flex; align-items: center; padding: .7rem 1.2rem; border-radius: 10px; border: 1px solid var(--border); color: var(--heading); text-decoration: none; background: var(--surface); }
.btn:hover { border-color: var(--accent); }
.btn--primary { background: var(--accent); color: #06121c; border-color: var(--accent); font-weight: 700; }
.band { padding: clamp(2rem, 5vw, 4rem) clamp(1rem, 4vw, 3rem); border-top: 1px solid var(--border); }
.cards, .pills { list-style: none; margin: 0; padding: 0; display: grid; gap: 1rem; }
.cards { grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); }
.cards li { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 1.25rem; color: var(--heading); }
.pills { grid-auto-flow: column; grid-auto-columns: max-content; overflow-x: auto; }
.pills li { border: 1px solid rgba(var(--accent-rgb), .5); border-radius: 999px; padding: .35rem .9rem; }
.phone { color: var(--accent); font-size: 1.6rem; font-weight: 700; text-decoration: none; }
.note, .foot { color: #9aa6bd; }
.foot { padding: 1.5rem clamp(1rem, 4vw, 3rem); border-top: 1px solid var(--border); }
`;
}

function buildMainJs(ctx: BuildContext): string {
  const cfg = toSceneConfig(ctx.settings, ctx.camera);
  const config = safeJson({ accent: ctx.settings.accent, background: THEME.background, scene: cfg });
  return `// Generated by ShowroomKit 3D. Plain ES module: no build step needed.
const CONFIG = ${config};
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@${THREE_VERSION}/build/three.module.js';
const root = document.documentElement;
const LANG_KEY = 'showroomkit:site:lang';
const LITE_KEY = 'showroomkit:site:lite';

// Language switch -----------------------------------------------------------
const savedLang = localStorage.getItem(LANG_KEY);
if (savedLang === 'en' || savedLang === 'pa') root.dataset.lang = savedLang;
const syncLang = () => {
  root.lang = root.dataset.lang;
  document.querySelectorAll('[data-set-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setLang === root.dataset.lang)));
};
document.querySelectorAll('[data-set-lang]').forEach((b) =>
  b.addEventListener('click', () => {
    root.dataset.lang = b.dataset.setLang;
    localStorage.setItem(LANG_KEY, b.dataset.setLang);
    syncLang();
  }),
);
syncLang();

// 3D hero (skipped on Save-Data, slow connections, reduced data or when the visitor opts out) -----
const stage = document.getElementById('stage');
const liteBtn = document.getElementById('lite');
const conn = navigator.connection;
const saveData = Boolean(conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '')));
let lite = localStorage.getItem(LITE_KEY) === '1' || (localStorage.getItem(LITE_KEY) === null && saveData);
liteBtn.setAttribute('aria-pressed', String(lite));
liteBtn.addEventListener('click', () => {
  localStorage.setItem(LITE_KEY, lite ? '0' : '1');
  location.reload();
});

async function startScene() {
  const THREE = await import(THREE_URL);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { scene: cfg, accent: accentHex, background } = CONFIG;
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(background, 1);
  stage.appendChild(renderer.domElement);
  stage.classList.add('stage--live');

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(background, cfg.atmosphere.fog.density);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0.4, 10);
  const accent = new THREE.Color(accentHex);
  scene.add(new THREE.HemisphereLight(0xc7dcff, background, 0.8));
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(4, 6, 6);
  scene.add(key);

  const glass = new THREE.MeshPhysicalMaterial({ color: 0x1a2436, transparent: true, opacity: cfg.glass.opacity, clearcoat: cfg.glass.sheen, roughness: 0.65 - cfg.glass.sheen * 0.6, side: THREE.DoubleSide, depthWrite: false });
  const edges = new THREE.LineBasicMaterial({ color: accent });
  const cluster = new THREE.Group();
  cluster.position.x = 3.2;
  scene.add(cluster);
  const mono = new THREE.BoxGeometry(1.5, 3.4, 0.5);
  cluster.add(new THREE.Mesh(mono, glass), new THREE.LineSegments(new THREE.EdgesGeometry(mono), edges));
  const panelGeo = new THREE.BoxGeometry(1.25, 0.8, 0.05);
  const panelEdges = new THREE.EdgesGeometry(panelGeo);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const y = Math.sin(i * 1.7) * 1.1;
    const p = new THREE.Mesh(panelGeo, glass);
    p.position.set(Math.cos(a) * 2.6, y, Math.sin(a) * 2.6);
    p.lookAt(0, y, 0);
    p.add(new THREE.LineSegments(panelEdges, edges));
    cluster.add(p);
  }
  const count = cfg.particles.count;
  const pos = new Float32Array(Math.max(count, 1) * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 16;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 9;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 12 - 1;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setDrawRange(0, count);
  const sparks = new THREE.Points(geo, new THREE.PointsMaterial({ color: accent, size: 0.04, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(sparks);

  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };
  new ResizeObserver(resize).observe(stage);
  resize();
  if (reduced) return;

  let raf = 0, t = 0, last = performance.now();
  const frame = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    t += dt;
    cluster.rotation.y = t * 0.12;
    sparks.rotation.y = t * 0.02;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    else if (!e.isIntersecting) { cancelAnimationFrame(raf); raf = 0; }
  }).observe(stage);
}

if (!lite) {
  startScene().catch(() => {
    // Offline, blocked CDN or no WebGL: the static monolith in the HTML stays as the hero.
  });
}
`;
}

function buildReadme(ctx: BuildContext, slug: string): string {
  return `# ${ctx.pitch.businessName}

Static bilingual (English / ਪੰਜਾਬੀ) website generated by [ShowroomKit 3D](https://github.com/).

- \`index.html\`: all content, both languages, JSON-LD \`LocalBusiness\` schema.
- \`styles.css\`, \`main.js\`: plain CSS and an ES module. No build step.
- \`vercel.json\`, \`.nojekyll\`: ready for Vercel or GitHub Pages.

## Before launch
1. Replace placeholder details (name, region, phone) with details your client has verified.
2. The 3D hero loads three.js ${THREE_VERSION} from jsDelivr. For a fully offline site, download it and change \`THREE_URL\` in \`main.js\`.
3. The 3D scene switches off automatically on Save-Data / 2G and for reduced-motion visitors; the static hero stays.

Folder name suggestion: \`${slug}\`.

Licence: sample generator output is yours to use.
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

export function buildSiteFiles(ctx: BuildContext, lang: Lang): ZipEntry[] {
  const slug = fileSlug(ctx);
  return [
    { path: `${slug}/index.html`, content: buildIndexHtml(ctx, lang) },
    { path: `${slug}/styles.css`, content: buildCss(ctx) },
    { path: `${slug}/main.js`, content: buildMainJs(ctx) },
    { path: `${slug}/vercel.json`, content: VERCEL_JSON },
    { path: `${slug}/.nojekyll`, content: '' },
    { path: `${slug}/README.md`, content: buildReadme(ctx, slug) },
  ];
}

export function buildSiteZip(ctx: BuildContext, lang: Lang): { filename: string; data: Uint8Array } {
  return { filename: `${fileSlug(ctx)}-site.zip`, data: createZip(buildSiteFiles(ctx, lang)) };
}
