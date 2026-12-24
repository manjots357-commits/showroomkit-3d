import { useTx } from '../i18n';
import { lazy, Suspense, type Dispatch, type SetStateAction } from 'react';
import { PRESETS, type IndustryPreset, type PresetId } from '../data/presets';
import { toStarterConfigJSON, type CameraState, type SceneSettings } from '../lib/sceneConfig';
import type { ResolvedPitch } from '../lib/pitch';
import SectionHeader from './SectionHeader';
import PreviewOverlay from './PreviewOverlay';
import ControlPanel from './ControlPanel';

// three.js is loaded on demand so the page paints before WebGL code arrives.
const ShowroomCanvas = lazy(() => import('./ShowroomCanvas'));

interface Props {
  preset: IndustryPreset;
  pitch: ResolvedPitch;
  settings: SceneSettings;
  camera: CameraState;
  pulseKey: number;
  reducedMotion: boolean;
  onSettingsChange: Dispatch<SetStateAction<SceneSettings>>;
  onSelectPreset: (id: PresetId) => void;
  onReset: () => void;
  onToggleCamera: () => void;
}

export default function SandboxSection(props: Props) {
  const { preset, pitch, settings, camera, pulseKey, reducedMotion } = props;
  const tx = useTx();

  return (
    <section id="sandbox" className="section" aria-labelledby="sandbox-title">
      <div className="container">
        <SectionHeader id="sandbox-title" eyebrow={tx('01 · Live Sandbox')} title={tx('3D Showroom Preview')}>
          {tx('Pick a weather mode, tune fog, snow, glass, parallax and particles in real time, then export the exact values as a starter config for your build.')}
        </SectionHeader>

        <div className="preset-chips reveal" role="group" aria-label={tx('Quick preset switch')}>
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="chip"
              aria-pressed={p.id === preset.id}
              onClick={() => props.onSelectPreset(p.id)}
            >
              <span className="chip__dot" style={{ background: p.accent }} aria-hidden="true" />
              {p.shortName}
            </button>
          ))}
        </div>

        <div className="sandbox reveal">
          <div className="sandbox__stage card">
            <Suspense fallback={<div className="showroom-canvas showroom-canvas--loading" aria-hidden="true" />}>
              <ShowroomCanvas settings={settings} camera={camera} pulseKey={pulseKey} reducedMotion={reducedMotion} />
            </Suspense>
            <PreviewOverlay preset={preset} pitch={pitch} />
          </div>
          <ControlPanel
            settings={settings}
            camera={camera}
            reducedMotion={reducedMotion}
            configJSON={toStarterConfigJSON(settings, preset, camera)}
            onChange={props.onSettingsChange}
            onReset={props.onReset}
            onToggleCamera={props.onToggleCamera}
          />
        </div>
      </div>
    </section>
  );
}
