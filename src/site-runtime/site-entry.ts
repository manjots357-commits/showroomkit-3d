/** Page behaviour of an exported site: language, low-bandwidth mode, 3D loading, reveals, quote form. */
import type { SceneApi, SiteConfig, SiteLang, Snap } from './types';

const root = document.documentElement;
const stage = document.getElementById('stage');
const liteBtn = document.getElementById('lite');
const status = document.getElementById('stage-status');
const cfg = JSON.parse(document.getElementById('site-config')?.textContent || '{}') as SiteConfig;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Storage can be blocked (private windows, some file:// setups): the page must not depend on it.
// The path is part of the key because every file:// page, and every GitHub Pages project, shares one origin.
const page = location.protocol === 'blob:' ? 'preview' : location.pathname.replace(/index\.html$/, '');
const store = {
  get(k: string): string | null {
    try {
      return localStorage.getItem(`showroomkit:site:${page}:${k}`);
    } catch {
      return null;
    }
  },
  set(k: string, v: string) {
    try {
      localStorage.setItem(`showroomkit:site:${page}:${k}`, v);
    } catch {
      /* not remembered, that is all */
    }
  },
};

let scene: SceneApi | null = null;
let lang: SiteLang = root.lang === 'pa' ? 'pa' : 'en';

// Language ---------------------------------------------------------------------
function setLang(next: SiteLang) {
  lang = next;
  root.lang = next;
  root.dataset.lang = next;
  document.querySelectorAll<HTMLElement>('[data-set-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setLang === next)));
  scene?.setLang(next);
}
document.querySelectorAll<HTMLElement>('[data-set-lang]').forEach((b) =>
  b.addEventListener('click', () => {
    setLang(b.dataset.setLang === 'pa' ? 'pa' : 'en');
    store.set('lang', lang);
  }),
);
// The builder's preview always opens in the builder's own language.
const savedLang = page === 'preview' ? null : store.get('lang');
setLang(savedLang === 'pa' || savedLang === 'en' ? savedLang : lang);

// 3D -----------------------------------------------------------------------------
type Reason = 'webgl' | 'load' | 'error';
let loading: Promise<void> | null = null;

/** Says why there is no 3D instead of failing silently. */
function setReason(reason: Reason | null) {
  root.classList.toggle('no-3d', reason !== null);
  if (!status) return;
  status.hidden = reason === null;
  status.dataset.reason = reason ?? '';
}

function hasWebGL(): boolean {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

function loadScene(): Promise<void> {
  loading ??= new Promise((resolve, reject) => {
    if (window.ShowroomScene) return resolve();
    const s = document.createElement('script');
    s.src = 'scene.js';
    s.onload = () => resolve();
    s.onerror = () => {
      loading = null;
      s.remove();
      reject(new Error('scene.js could not be loaded'));
    };
    document.head.appendChild(s);
  });
  return loading;
}

function snaps(): Snap[] {
  return [...document.querySelectorAll<HTMLCanvasElement>('canvas[data-snap]')].map((canvas) => {
    const [prop, yaw, zoom, y] = (canvas.dataset.snap ?? '').split(',').map(Number);
    return { canvas, prop, yaw, zoom, y };
  });
}

const whenNear = (el: Element) =>
  new Promise<void>((resolve) => {
    if (!('IntersectionObserver' in window)) return resolve();
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watch.disconnect();
        resolve();
      },
      { rootMargin: '300px' },
    );
    watch.observe(el);
  });

let lite = false;
async function start3d() {
  if (!stage || scene) return;
  if (!hasWebGL()) return setReason('webgl');
  try {
    await loadScene();
  } catch (e) {
    console.error(e);
    return setReason('load');
  }
  try {
    // The name is painted on the stage, so its fonts must be ready first.
    await Promise.race([
      Promise.all([document.fonts.load('600 80px "Bodoni Moda"', 'A'), document.fonts.load('800 80px "Noto Sans Gurmukhi"', 'ਅ')]),
      new Promise((r) => setTimeout(r, 2500)),
    ]).catch(() => undefined);
    if (lite || scene) return;
    scene = window.ShowroomScene!.mount(stage, cfg, {
      reduced,
      lang,
      onLost: () => {
        scene = null;
        stage.classList.remove('stage--live');
        root.classList.remove('is-3d');
        setReason('error');
      },
    });
    setReason(null);
    const mounted = scene;
    await mounted.ready;
    if (scene !== mounted) return;
    stage.classList.add('stage--live');
    root.classList.add('is-3d');
    // The close-ups are drawn only when the visitor gets near them.
    const list = snaps();
    const near = list[0]?.canvas.closest('section');
    if (near) await whenNear(near);
    if (scene !== mounted) return;
    await mounted.snap(list);
    root.classList.add('has-snaps');
  } catch (e) {
    console.error('3D stage failed to start:', e);
    scene = null;
    stage.querySelector('canvas')?.remove();
    stage.classList.remove('stage--live');
    root.classList.remove('is-3d');
    setReason('error');
  }
}
function stop3d() {
  scene?.destroy();
  scene = null;
  stage?.classList.remove('stage--live');
  root.classList.remove('is-3d');
  setReason(null);
}

function setLite(on: boolean) {
  lite = on;
  root.classList.toggle('is-lite', on);
  liteBtn?.setAttribute('aria-pressed', String(on));
  if (on) stop3d();
  else void start3d();
}
const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
const slowNet = !!net && (net.saveData === true || /(^|-)2g$/.test(net.effectiveType ?? ''));
const savedLite = store.get('lite');
setLite(savedLite === null ? slowNet : savedLite === '1');
liteBtn?.addEventListener('click', () => {
  setLite(!lite);
  store.set('lite', lite ? '1' : '0');
});

// Reveals ------------------------------------------------------------------------
const reveals = document.querySelectorAll<HTMLElement>('[data-reveal]');
if (!reduced && 'IntersectionObserver' in window) {
  root.classList.add('can-reveal');
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }),
    { rootMargin: '0px 0px -8% 0px' },
  );
  reveals.forEach((el) => io.observe(el));
}

// Quote form: opens WhatsApp with the message written out. Nothing is stored or sent elsewhere. -------
const form = document.querySelector<HTMLFormElement>('form[data-wa]');
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const text = [data.get('name'), data.get('service'), data.get('message')].map((v) => String(v ?? '').trim()).filter(Boolean).join('\n');
  window.open(`https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
});
