import { useEffect, useRef, useState } from 'react';
import { ShowroomScene } from '../three/ShowroomScene';
import { isWebGLAvailable } from '../lib/webgl';
import type { CameraState, SceneSettings } from '../lib/sceneConfig';
import WebGLFallback from './WebGLFallback';

const CANVAS_LABEL =
  'Interactive 3D showroom: a floating glass monolith surrounded by glass cards, with adjustable fog, snow and drifting particles. Move your pointer to tilt the scene.';

interface Props {
  settings: SceneSettings;
  camera: CameraState;
  pulseKey: number;
  reducedMotion: boolean;
}

export default function ShowroomCanvas({ settings, camera, pulseKey, reducedMotion }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<ShowroomScene | null>(null);
  const [failed, setFailed] = useState(false);

  // Latest props for the mount effect, so the scene is created only once.
  const initial = useRef({ settings, camera, reducedMotion });
  initial.current = { settings, camera, reducedMotion };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (!isWebGLAvailable()) {
      setFailed(true);
      return;
    }
    let scene: ShowroomScene;
    try {
      scene = new ShowroomScene({ container, label: CANVAS_LABEL, ...initial.current });
    } catch (err) {
      console.warn('[ShowroomKit 3D] WebGL scene failed to initialise, showing fallback.', err);
      setFailed(true);
      return;
    }
    sceneRef.current = scene;
    const { canvas } = scene;

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFailed(true);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    return () => {
      canvas.removeEventListener('webglcontextlost', onContextLost);
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.update(settings);
  }, [settings]);

  useEffect(() => {
    sceneRef.current?.setCameraState(camera);
  }, [camera]);

  useEffect(() => {
    sceneRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  const firstPulse = useRef(true);
  useEffect(() => {
    if (firstPulse.current) {
      firstPulse.current = false;
      return;
    }
    sceneRef.current?.pulse();
  }, [pulseKey]);

  if (failed) return <WebGLFallback />;

  return (
    // The scene appends (and on dispose removes) its own <canvas> here.
    <div ref={containerRef} className="showroom-canvas" />
  );
}
