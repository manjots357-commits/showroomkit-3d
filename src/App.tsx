import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DEFAULT_PRESET_ID, getPreset, localizePreset, type PresetId } from './data/presets';
import { I18nContext, isLang, makeT, type I18n, type Lang } from './i18n';
import { DEFAULT_SETTINGS, type CameraState, type SceneSettings } from './lib/sceneConfig';
import { buildPrompts } from './lib/prompts';
import {
  DEFAULT_LAYOUT_ID,
  EMPTY_PITCH,
  LAYOUTS,
  getLayout,
  isPitchInputs,
  resolvePitch,
  type LayoutId,
} from './lib/pitch';
import type { BuildContext } from './lib/handoff';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useReducedMotion } from './hooks/useReducedMotion';
import Nav from './components/Nav';
import Hero from './components/Hero';
import SandboxSection from './components/SandboxSection';
import PresetsSection from './components/PresetsSection';
import PitchSection from './components/PitchSection';
import StarterCodeSection from './components/StarterCodeSection';
import PromptsSection from './components/PromptsSection';
import ChecklistSection from './components/ChecklistSection';
import Footer from './components/Footer';

gsap.registerPlugin(ScrollTrigger);

const isLayoutId = (v: unknown): v is LayoutId => LAYOUTS.some((l) => l.id === v);

function hexToRgb(hex: string): string {
  const n = parseInt(hex.replace('#', ''), 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

export default function App() {
  const reducedMotion = useReducedMotion();
  const [presetId, setPresetId] = useState<PresetId>(DEFAULT_PRESET_ID);
  const [lang, setLang] = useLocalStorage<Lang>('showroomkit:lang:v1', 'en', isLang);
  const preset = useMemo(() => localizePreset(getPreset(presetId), lang), [presetId, lang]);
  const i18n = useMemo<I18n>(() => ({ lang, setLang, t: makeT(lang) }), [lang, setLang]);
  const [settings, setSettings] = useState<SceneSettings>({ ...DEFAULT_SETTINGS, accent: preset.accent });
  const [camera, setCamera] = useState<CameraState>('hero');
  const [pulseKey, setPulseKey] = useState(0);
  const [storedPitch, setPitchInputs] = useLocalStorage('showroomkit:pitch:v1', EMPTY_PITCH, isPitchInputs);
  // Older saved pitches predate the phone field.
  const pitchInputs = useMemo(() => ({ ...EMPTY_PITCH, ...storedPitch }), [storedPitch]);
  const [layoutId, setLayoutId] = useLocalStorage<LayoutId>('showroomkit:layout:v1', DEFAULT_LAYOUT_ID, isLayoutId);
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.documentElement.lang = lang === 'pa' ? 'pa' : 'en';
  }, [lang]);

  // Re-theme the whole UI from the current accent.
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--accent', settings.accent);
    root.style.setProperty('--accent-rgb', hexToRgb(settings.accent));
  }, [settings.accent]);

  // Section reveal animations (skipped entirely for reduced motion).
  useEffect(() => {
    if (reducedMotion || !mainRef.current) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        });
      });
    }, mainRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  const selectPreset = useCallback((id: PresetId) => {
    setPresetId(id);
    setSettings((s) => ({ ...s, accent: getPreset(id).accent }));
    setPulseKey((k) => k + 1);
  }, []);

  const resetScene = useCallback(() => {
    setSettings({ ...DEFAULT_SETTINGS, accent: getPreset(presetId).accent });
    setCamera('hero');
    setPulseKey((k) => k + 1);
  }, [presetId]);

  const toggleCamera = useCallback(() => {
    setCamera((c) => (c === 'hero' ? 'scroll' : 'hero'));
    setPulseKey((k) => k + 1);
  }, []);

  const pitch = useMemo(() => resolvePitch(pitchInputs, preset), [pitchInputs, preset]);
  const ctx = useMemo<BuildContext>(
    () => ({ preset, settings, camera, pitch, layout: getLayout(layoutId) }),
    [preset, settings, camera, pitch, layoutId],
  );
  const prompts = useMemo(() => buildPrompts(ctx), [ctx]);

  return (
    <I18nContext.Provider value={i18n}>
      <a className="skip-link" href="#main">
        {i18n.t('skip')}
      </a>
      <Nav />
      <main id="main" ref={mainRef}>
        <Hero />
        <SandboxSection
          preset={preset}
          pitch={pitch}
          settings={settings}
          camera={camera}
          pulseKey={pulseKey}
          reducedMotion={reducedMotion}
          onSettingsChange={setSettings}
          onSelectPreset={selectPreset}
          onReset={resetScene}
          onToggleCamera={toggleCamera}
        />
        <PresetsSection activeId={presetId} onSelect={selectPreset} />
        <PitchSection
          preset={preset}
          inputs={pitchInputs}
          pitch={pitch}
          layoutId={layoutId}
          settings={settings}
          onInputsChange={setPitchInputs}
          onLayoutChange={setLayoutId}
        />
        <StarterCodeSection ctx={ctx} />
        <PromptsSection preset={preset} prompts={prompts} businessName={pitch.businessName} />
        <ChecklistSection />
      </main>
      <Footer />
    </I18nContext.Provider>
  );
}
